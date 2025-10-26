// parser.ts (FULL UPDATED FILE - Advanced Collections)

import { Token, TokenType } from './token';
import * as AST from './ast';

// Define operator precedence groups (higher value = tighter binding/higher precedence)
const BINARY_PRECEDENCE: { [key: string]: number } = {
    // NEW: 'in' operator has very low precedence, slightly higher than comparison (1)
    'in': 1.5,
    
    // Existing comparison and arithmetic
    'is greater than': 1, 'is less than': 1, 'is equal to': 1,
    'plus': 2,
    'minus': 2, 
    'times': 3, 'divided by': 3,
};

export class Parser {
    private tokens: Token[];
    private currentTokenIndex: number = 0;
    private isDebugMode: boolean = false; 

    constructor(tokens: Token[], debugMode: boolean = false) {
        this.tokens = tokens;
        this.isDebugMode = debugMode;
    }

    private logDebug(message: string): void {
        if (this.isDebugMode) {
            console.log(message);
        }
    }

    // =================================================================
    // TOKEN STREAM HELPERS (Unchanged)
    // =================================================================

    private peek(): Token { return this.tokens[this.currentTokenIndex]; }
    private lookAhead(offset: number = 1): Token | null {
        const index = this.currentTokenIndex + offset;
        return index < this.tokens.length ? this.tokens[index] : null;
    }
    private consume(expectedType: TokenType, expectedValue?: string): Token {
        const token = this.peek();
        
        this.logDebug(`[LOG] CONSUMED: ${token.type.toString()} ('${token.value}')`);

        if (token.type !== expectedType) {
            const valueDisplay = token.value ? `'${token.value}'` : 'null';
            throw new Error(`Parser Error: Expected ${expectedType.toString()} but found ${token.type.toString()} (${valueDisplay}) at line ${token.line}, column ${token.column}.`);
        }
        if (expectedValue && token.value !== expectedValue) {
            throw new Error(`Parser Error: Expected value '${expectedValue}' but found '${token.value}'.`);
        }

        this.currentTokenIndex++;
        return token;
    }

    // =================================================================
    // MAIN ENTRY POINT (Unchanged)
    // =================================================================

    public parse(): AST.Program {
        const statements: AST.Statement[] = [];
        this.logDebug(`[LOG] PARSER START: Starting with debug mode ${this.isDebugMode}.`);
        
        while (this.peek().type !== TokenType.EOF) {
            statements.push(this.parseStatement());
            if (this.peek().type === TokenType.DOT) {
                this.consume(TokenType.DOT);
            }
        }
        return { type: 'Program', body: statements } as AST.Program;
    }

    // =================================================================
    // STATEMENT PARSERS (UPDATED SWITCHBOARD)
    // =================================================================

    private parseStatement(): AST.Statement {
        const token = this.peek();

        this.logDebug(`[LOG] STATEMENT: Attempting to parse statement starting with: ${token.type.toString()} ('${token.value}')`);

        switch (token.type) {
            case TokenType.KEYWORD_SHOW: return this.parseShowStatement();
            case TokenType.KEYWORD_TO: return this.parseRoutineDeclaration();
            case TokenType.KEYWORD_GIVE_BACK: return this.parseReturnStatement();
            
            case TokenType.KEYWORD_IF: return this.parseIfStatement();
            
            case TokenType.KEYWORD_WHILE: return this.parseWhileStatement();
            case TokenType.KEYWORD_FOR: return this.parseForEachStatement();
            
            case TokenType.KEYWORD_ATTEMPT: return this.parseTryCatchStatement(); 
            
            case TokenType.KEYWORD_CLEAR: return this.parseCollectionClearStatement();
            
            case TokenType.KEYWORD_APPEND: return this.parseListAppendStatement(); // NEW

            case TokenType.IDENTIFIER:
                // 1. Check for 'variable is Input [as Number] with "prompt"' assignment
                if (this.lookAhead()?.type === TokenType.KEYWORD_IS && this.lookAhead(2)?.type === TokenType.KEYWORD_INPUT) {
                    return this.parseInputStatement();
                }
                // 2. Standard Variable Declaration
                if (this.lookAhead()?.type === TokenType.KEYWORD_IS) {
                    return this.parseVariableDeclaration();
                }
                break;
        }
        
        throw new Error(`Parser Error: Unexpected token '${token.value}' when expecting a statement.`);
    }

    // --- Collection Statement Parsers (NEW) ---
    private parseCollectionClearStatement(): AST.CollectionClearStatement {
        this.consume(TokenType.KEYWORD_CLEAR, 'clear');
        
        const collection = this.parsePrimaryExpression(); 

        return {
            type: 'CollectionClearStatement',
            collection: collection,
        } as AST.CollectionClearStatement;
    }

    private parseListAppendStatement(): AST.ListAppendStatement {
        this.consume(TokenType.KEYWORD_APPEND, 'append');
        
        // 1. Element to append
        const element = this.parseExpression(); 

        this.consume(TokenType.KEYWORD_TO, 'to');

        // 2. List handle
        const collection = this.parsePrimaryExpression();

        return {
            type: 'ListAppendStatement',
            collection: collection,
            element: element,
        } as AST.ListAppendStatement;
    }
    
    // --- User Input Parser ---
    private parseInputStatement(): AST.InputStatement {
        const targetVariable = this.parseIdentifier();
        this.consume(TokenType.KEYWORD_IS, 'is');
        this.consume(TokenType.KEYWORD_INPUT, 'Input');
        
        let castType: 'STRING' | 'NUMBER' = 'STRING';

        // Check for optional "as Number" casting
        if (this.peek().type === TokenType.KEYWORD_AS) {
            this.consume(TokenType.KEYWORD_AS, 'as');
            this.consume(TokenType.IDENTIFIER, 'Number');
            castType = 'NUMBER';
        }
        
        this.consume(TokenType.KEYWORD_WITH, 'with');
        const prompt = this.parseExpression(); 

        return {
            type: 'InputStatement',
            targetVariable: targetVariable,
            prompt: prompt,
            castType: castType,
        } as AST.InputStatement;
    }

    // --- Core Parsers ---

    private parseTryCatchStatement(): AST.TryCatchStatement {
        this.consume(TokenType.KEYWORD_ATTEMPT); this.consume(TokenType.COLON); 
        const tryBody = this.parseBlockStatementUntilIfFailed(); 
        this.consume(TokenType.KEYWORD_IF, 'If'); this.consume(TokenType.KW_FAILED, 'Failed'); 
        this.consume(TokenType.KEYWORD_AS);
        const errorVariable = this.parseIdentifier(); this.consume(TokenType.COLON); 
        const catchBody = this.parseBlockStatement(TokenType.KEYWORD_END, 'Attempt'); 
        return { type: 'TryCatchStatement', tryBody: tryBody, catchBody: catchBody, errorVariable: errorVariable } as AST.TryCatchStatement;
    }

    private parseRoutineDeclaration(): AST.RoutineDeclaration {
        this.consume(TokenType.KEYWORD_TO); const name = this.parseIdentifier(); const parameters: AST.Identifier[] = [];
        if (this.peek().type === TokenType.KEYWORD_WITH) { this.consume(TokenType.KEYWORD_WITH); do { parameters.push(this.parseIdentifier()); if (this.peek().type === TokenType.COMMA) { this.consume(TokenType.COMMA); } else { break; } } while (this.peek().type === TokenType.IDENTIFIER); }
        this.consume(TokenType.COLON); const body = this.parseBlockStatement(TokenType.KEYWORD_END, 'Routine');
        return { type: 'RoutineDeclaration', name: name, parameters: parameters, body: body } as AST.RoutineDeclaration;
    }
    
    private parseReturnStatement(): AST.ReturnStatement {
        this.consume(TokenType.KEYWORD_GIVE_BACK); const argument = this.peek().type !== TokenType.EOF ? this.parseExpression() : null;
        return { type: 'ReturnStatement', argument: argument } as AST.ReturnStatement;
    }

    private parseShowStatement(): AST.ShowStatement { 
        this.consume(TokenType.KEYWORD_SHOW); const expression = this.parseExpression(); 
        return { type: 'ShowStatement', expression: expression } as AST.ShowStatement;
    }

    private parseVariableDeclaration(): AST.VariableDeclaration { 
        const identifier = this.parseIdentifier(); this.consume(TokenType.KEYWORD_IS); 
        
        const value = this.parseExpression();
        return { type: 'VariableDeclaration', name: identifier, value: value } as AST.VariableDeclaration;
    }

    private parseIfStatement(): AST.IfStatement { 
        this.consume(TokenType.KEYWORD_IF); const test = this.parseExpression(); this.consume(TokenType.COLON);
        const consequent = this.parseBlockStatement(TokenType.KEYWORD_END, 'If');
        return { type: 'IfStatement', test: test, consequent: consequent, alternate: null } as AST.IfStatement;
    }
    
    private parseWhileStatement(): AST.WhileStatement { 
        this.consume(TokenType.KEYWORD_WHILE); const test = this.parseExpression(); this.consume(TokenType.COLON);
        const body = this.parseBlockStatement(TokenType.KEYWORD_END, 'Loop');
        return { type: 'WhileStatement', test: test, body: body } as AST.WhileStatement;
    }
    
    private parseForEachStatement(): AST.ForEachStatement { 
        this.consume(TokenType.KEYWORD_FOR); this.consume(TokenType.KEYWORD_EACH); const item = this.parseIdentifier();
        this.consume(TokenType.KEYWORD_IN); const collection = this.parseExpression(); this.consume(TokenType.COLON);
        const body = this.parseBlockStatement(TokenType.KEYWORD_END, 'Loop');
        return { type: 'ForEachStatement', item: item, collection: collection, body: body } as AST.ForEachStatement;
    }
    
    private parseBlockStatement(endType: TokenType, endValue: string): AST.BlockStatement { 
        const statements: AST.Statement[] = [];
        while (true) {
            const current = this.peek();
            
            if (endType === TokenType.KEYWORD_IF && current.type === TokenType.KEYWORD_IF && this.lookAhead()?.type === TokenType.KW_FAILED) { break; }
            if (current.type === TokenType.KEYWORD_END && this.lookAhead()?.value === endValue) { break; }
            if (current.type === TokenType.EOF) { throw new Error(`Parser Error: Reached EOF before finding '${endValue}' marker.`); }
            
            statements.push(this.parseStatement());
        }

        const firstTokenValue = this.peek().value as string;
        if (firstTokenValue === 'If') { this.consume(TokenType.KEYWORD_IF, 'If'); this.consume(TokenType.KW_FAILED, 'Failed'); } 
        else if (firstTokenValue === 'End') { this.consume(TokenType.KEYWORD_END, 'End'); this.consume(this.peek().type, endValue); } 
        else { throw new Error(`Parser Error: Block ended unexpectedly without consuming markers.`); }

        return { type: 'BlockStatement', statements: statements } as AST.BlockStatement;
    }
    
    private parseBlockStatementUntilIfFailed(): AST.BlockStatement {
        const statements: AST.Statement[] = [];
        while (true) {
            const current = this.peek();
            if (current.type === TokenType.KEYWORD_IF && this.lookAhead()?.type === TokenType.KW_FAILED) { break; }
            if (current.type === TokenType.EOF) { throw new Error(`Parser Error: Reached EOF before finding 'If Failed' marker.`); }
            statements.push(this.parseStatement());
        }
        return { type: 'BlockStatement', statements: statements } as AST.BlockStatement;
    }


    // --- Expression Parsers (UPDATED FOR SIZE OF) ---
    private parseCompoundOperator(): string | null { 
        const token = this.peek();
        if (token.type === TokenType.KEYWORD_IS) {
            const next = this.lookAhead(); const nextNext = this.lookAhead(2);
            if (next?.type === TokenType.KW_GREATER && nextNext?.type === TokenType.KW_THAN) { this.consume(TokenType.KEYWORD_IS); this.consume(TokenType.KW_GREATER); this.consume(TokenType.KW_THAN); return 'is greater than'; }
            if (next?.type === TokenType.KW_LESS && nextNext?.type === TokenType.KW_THAN) { this.consume(TokenType.KEYWORD_IS); this.consume(TokenType.KW_LESS); this.consume(TokenType.KW_THAN); return 'is less than'; }
            if (next?.type === TokenType.KW_EQUAL && nextNext?.type === TokenType.KW_TO) { this.consume(TokenType.KEYWORD_IS); this.consume(TokenType.KW_EQUAL); this.consume(TokenType.KW_TO); return 'is equal to'; }
            return null;
        }
        if (token.type === TokenType.OP_DIVIDE) { const next = this.lookAhead(); if (next?.type === TokenType.KW_BY) { this.consume(TokenType.OP_DIVIDE); this.consume(TokenType.KW_BY); return 'divided by'; } }
        if (token.type === TokenType.OP_PLUS || token.type === TokenType.OP_TIMES || token.type === TokenType.OP_MINUS) { const operator = token.value as string; this.consume(token.type); return operator; }
        return null;
    }
    private parseExpression(): AST.Expression { return this.parseBinaryExpression(0); }
    private parsePrimaryExpression(): AST.Expression {
        const token = this.peek();
        
        // 1. Collection Size Expression (NEW)
        if (token.type === TokenType.KEYWORD_SIZE && this.lookAhead()?.type === TokenType.KEYWORD_OF) {
            this.consume(TokenType.KEYWORD_SIZE, 'size');
            this.consume(TokenType.KEYWORD_OF, 'of');
            const collection = this.parsePrimaryExpression();
            return { type: 'CollectionSizeExpression', collection: collection } as AST.CollectionSizeExpression;
        }

        if (token.type === TokenType.PAREN_LEFT) { this.consume(TokenType.PAREN_LEFT); const expr = this.parseExpression(); this.consume(TokenType.PAREN_RIGHT); return expr; }
        if (token.type === TokenType.KEYWORD_TRUE || token.type === TokenType.KEYWORD_FALSE) { this.consume(token.type); return { type: 'Literal', value: token.type === TokenType.KEYWORD_TRUE } as AST.Literal; }
        if (token.type === TokenType.IDENTIFIER && this.lookAhead()?.type === TokenType.KEYWORD_WITH) { return this.parseRoutineCall(); }
        if (token.type === TokenType.KEYWORD_MAP && this.lookAhead()?.type === TokenType.COLON) { return this.parseMapLiteral(); }
        if (token.type === TokenType.KEYWORD_LIST && this.lookAhead()?.type === TokenType.COLON) { return this.parseListLiteral(); }
        if (token.type === TokenType.NUMBER || token.type === TokenType.STRING) { this.consume(token.type); return { type: 'Literal', value: token.value as (string | number) } as AST.Literal; } 
        else if (token.type === TokenType.IDENTIFIER) { return this.parseIdentifier(); }
        throw new Error(`Parser Error: Expected a Primary Expression (Literal, Identifier, or Group) but found '${token.value}'.`);
    }
    private parseMapLiteral(): AST.MapLiteral { 
        this.consume(TokenType.KEYWORD_MAP); this.consume(TokenType.COLON); const properties: AST.MapProperty[] = [];
        while (this.peek().type !== TokenType.DOT && this.peek().type !== TokenType.EOF) {
            const keyToken = this.peek(); if (keyToken.type !== TokenType.IDENTIFIER && keyToken.type !== TokenType.STRING) { throw new Error("Parser Error: Map key must be an identifier or string literal."); }
            this.consume(keyToken.type); const key = keyToken.value as string; this.consume(TokenType.KEYWORD_IS);
            const value = this.parseExpression(); properties.push({ type: 'MapProperty', key: key, value: value } as AST.MapProperty);
            if (this.peek().type === TokenType.COMMA) { this.consume(TokenType.COMMA); } else if (this.peek().type === TokenType.DOT) { break; } else { throw new Error("Parser Error: Expected comma or dot after map property."); }
        }
        return { type: 'MapLiteral', properties: properties } as AST.MapLiteral;
    }
    private parseListLiteral(): AST.ListLiteral { 
        this.consume(TokenType.KEYWORD_LIST); this.consume(TokenType.COLON); const elements: AST.Expression[] = [];
        while (this.peek().type !== TokenType.DOT && this.peek().type !== TokenType.EOF) {
            elements.push(this.parseExpression());
            if (this.peek().type === TokenType.COMMA) { this.consume(TokenType.COMMA); } else if (this.peek().type === TokenType.DOT) { break; } else { throw new Error("Parser Error: Expected comma or dot after list element."); }
        }
        return { type: 'ListLiteral', elements: elements } as AST.ListLiteral;
    }
    private parseRoutineCall(): AST.RoutineCall { 
        const callee = this.parseIdentifier(); this.consume(TokenType.KEYWORD_WITH); const args: AST.Expression[] = [];
        do { args.push(this.parseExpression()); if (this.peek().type === TokenType.COMMA) { this.consume(TokenType.COMMA); } else { break; } } while (this.peek().type !== TokenType.EOF);
        return { type: 'RoutineCall', callee: callee, arguments: args } as AST.RoutineCall;
    }
    private parseIdentifier(): AST.Identifier { 
        const token = this.consume(TokenType.IDENTIFIER);
        return { type: 'Identifier', name: token.value as string } as AST.Identifier;
    }
    private parseBinaryExpression(minPrecedence: number): AST.Expression { 
        let left = this.parsePrimaryExpression(); 
        while (true) {
            const startPosition = this.currentTokenIndex;
            if (this.peek().type === TokenType.KEYWORD_FOR_KEY_START) { 
                // Skip Binary Expression checks and directly handle Map Access
                this.consume(TokenType.KEYWORD_FOR_KEY_START); 
                this.consume(TokenType.KW_KEY); 
                const key = this.parseExpression(); 
                left = { type: 'MapAccess', map: left, key: key } as AST.MapAccess; 
                continue; // Restart loop with new high-precedence left
            }
            const operator = this.parseCompoundOperator();
            if (!operator) { break; }
            const precedence = BINARY_PRECEDENCE[operator];
            if (precedence === undefined || precedence < minPrecedence) { this.currentTokenIndex = startPosition; break; }
            const right = this.parseBinaryExpression(precedence + 1);
            left = { type: 'BinaryExpression', operator: operator, left: left, right: right } as AST.BinaryExpression;
        }
        return left;
    }
}
