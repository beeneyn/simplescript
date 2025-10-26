// lexer.ts (FULL UPDATED FILE)

import { Token, TokenType, KEYWORDS } from './token';

export class Lexer {
    private sourceCode: string;
    private position: number = 0;
    private line: number = 1;
    private column: number = 1;
    
    constructor(sourceCode: string) {
        this.sourceCode = sourceCode;
    }

    private advance(count: number, value: string): void {
        this.position += count;
        this.column += count;
        const newlines = (value.match(/\n/g) || []).length;
        if (newlines > 0) {
            this.line += newlines;
            this.column = value.length - value.lastIndexOf('\n');
        }
    }
    
    // Rule definitions using an array of [Regex, Type | Function]
    private rules: [RegExp, TokenType | ((value: string) => Token)][] = [
        [/\s+|#.*/y, TokenType.UNKNOWN],
        
        // String Literals
        [/(["'])((?:(?!\1).)*)\1/y, (value: string) => {
             return { type: TokenType.STRING, value: value.slice(1, -1), line: this.line, column: this.column };
        }],

        // Number Literals (CRITICAL: Retain support for negative numbers starting an expression)
        // This regex now checks for standalone numbers or numbers prefixed by a minus sign.
        [/-?(\d+(\.\d+)?)/y, (value: string) => { 
            return { type: TokenType.NUMBER, value: parseFloat(value), line: this.line, column: this.column };
        }],

        // Identifiers and Keywords
        [/[a-zA-Z_][a-zA-Z0-9_]*/y, (value: string) => {
            const type = KEYWORDS[value] || TokenType.IDENTIFIER;
            return { type: type, value: value, line: this.line, column: this.column };
        }],
    ];

    public tokenize(): Token[] {
        const tokens: Token[] = [];

        while (this.position < this.sourceCode.length) {
            let matched = false;
            
            for (const [regex, action] of this.rules) {
                regex.lastIndex = this.position;
                const match = regex.exec(this.sourceCode);

                if (match) {
                    const value = match[0];
                    this.advance(value.length, value);
                    
                    if (action !== TokenType.UNKNOWN) {
                        const token: Token = typeof action === 'function' 
                            ? action(value)
                            : { type: action, value: value, line: this.line, column: this.column };
                            
                        tokens.push(token);
                    }
                    matched = true;
                    break;
                }
            }

            if (matched) continue;

            // --- Manual Punctuation/Grouping Check (UPDATED) ---
            const current_char = this.sourceCode[this.position];
            let token_type: TokenType | null = null;

            if (current_char === ':') { token_type = TokenType.COLON; }
            else if (current_char === ',') { token_type = TokenType.COMMA; }
            else if (current_char === '.') { token_type = TokenType.DOT; }
            else if (current_char === '(') { token_type = TokenType.PAREN_LEFT; }
            else if (current_char === ')') { token_type = TokenType.PAREN_RIGHT; }
            // Subtraction sign ('-') is handled as part of the number regex or removed entirely.
            // If it appears alone, it must be an unknown character now.

            if (token_type) {
                tokens.push({ type: token_type, value: current_char, line: this.line, column: this.column });
                this.advance(1, current_char);
                matched = true;
            }

            if (!matched) {
                throw new Error(`SimpleScript Lexer Error: Unknown character '${current_char}' at line ${this.line}, column ${this.column}`);
            }
        }
        
        tokens.push({ type: TokenType.EOF, value: null, line: this.line, column: this.column });
        return tokens;
    }
}
