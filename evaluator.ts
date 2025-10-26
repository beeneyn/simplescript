// evaluator.ts (FULL UPDATED FILE - Web Readiness)

import * as AST from './ast';
import { Environment, RoutineType, RuntimeValue, isRuntimeValue } from './environment';
// We are removing all Node.js dependencies for browser compatibility.
// const readlineSync = require('readline-sync'); 

export class Evaluator {
    
    // Output buffer for web integration
    private outputBuffer: string[] = [];
    
    constructor() {
        this.outputBuffer = [];
    }
    
    public getOutput(): string[] {
        return this.outputBuffer;
    }

    // =================================================================
    // EXPRESSION HELPERS (Value Resolvers)
    // =================================================================

    private evaluateLiteral(node: AST.Literal): any { return node.value; }
    private evaluateIdentifier(node: AST.Identifier, env: Environment): any { return env.get(node.name); }
    
    private evaluateListLiteral(node: AST.ListLiteral, env: Environment): any[] {
        return node.elements.map(element => this.evaluate(element, env));
    }

    private evaluateMapLiteral(node: AST.MapLiteral, env: Environment): Map<string, any> {
        const map = new Map<string, any>();
        for (const prop of node.properties) {
            const value = this.evaluate(prop.value, env);
            map.set(prop.key, value);
        }
        return map;
    }
    
    private evaluateMapAccess(node: AST.MapAccess, env: Environment): any {
        const map = this.evaluate(node.map, env);
        const key = this.evaluate(node.key, env);

        if (!(map instanceof Map)) { throw new Error(`Runtime Error: Attempted 'for key' access on a non-Map type: ${typeof map}.`); }
        if (typeof key !== 'string' && typeof key !== 'number') { throw new Error(`Runtime Error: Map key must be a string or number, received ${typeof key}.`); }
        
        const keyString = String(key);
        if (!map.has(keyString)) { throw new Error(`Runtime Error: Key '${keyString}' not found in Map.`); }
        
        return map.get(keyString);
    }

    private evaluateBinaryExpression(node: AST.BinaryExpression, env: Environment): any {
        const left = this.evaluate(node.left, env);
        const right = this.evaluate(node.right, env);

        // Comparison Logic
        if (node.operator === 'is greater than') { return left > right; }
        if (node.operator === 'is less than') { return left < right; }
        if (node.operator === 'is equal to') { return left == right; }

        // Arithmetic Logic
        if (node.operator === 'plus') { 
            if (typeof left === 'string' || typeof right === 'string') {
                return String(left) + String(right);
            }
            return left + right; 
        }
        if (node.operator === 'times') { return left * right; }
        if (node.operator === 'divided by') {
            if (right === 0) { throw new Error("Runtime Error: Cannot divide by zero."); }
            return left / right;
        }
        if (node.operator === 'minus') { 
            return left - right;
        }

        throw new Error(`Runtime Error: Unknown operator '${node.operator}'.`);
    }

    private evaluateRoutineCall(node: AST.RoutineCall, env: Environment): any {
        const routine = env.get(node.callee.name);

        if (typeof routine !== 'object' || !('parameters' in routine) || !('body' in routine)) {
            throw new Error(`Runtime Error: '${node.callee.name}' is not a callable Routine.`);
        }
        
        const routineDef = routine as RoutineType;
        if (node.arguments.length !== routineDef.parameters.length) {
            throw new Error(`Runtime Error: Routine '${node.callee.name}' expected ${routineDef.parameters.length} arguments but received ${node.arguments.length}.`);
        }
        
        const routineEnv = new Environment(routineDef.env);
        
        for (let i = 0; i < node.arguments.length; i++) {
            const argValue = this.evaluate(node.arguments[i], env);
            routineEnv.set(routineDef.parameters[i].name, argValue);
        }
        
        const result = this.evaluate(routineDef.body, routineEnv);

        if (isRuntimeValue(result) && result.type === 'RETURN') {
            return result.value;
        }
        
        return null; 
    }

    private evaluateCollectionSizeExpression(node: AST.CollectionSizeExpression, env: Environment): number {
        const collectionName = (node.collection as AST.Identifier).name;
        const collection = env.get(collectionName);

        if (Array.isArray(collection)) {
            return collection.length;
        } else if (collection instanceof Map) {
            return collection.size;
        } else {
            throw new Error(`Runtime Error: Cannot get 'size of' non-collection type for '${collectionName}'.`);
        }
    }

    // =================================================================
    // STATEMENT EXECUTORS
    // =================================================================
    
    private executeInputStatement(node: AST.InputStatement, env: Environment): any {
        const promptText = this.evaluate(node.prompt, env);

        // --- WEB INTEGRATION FIX: Use prompt() or pre-defined input ---
        // Since synchronous input (readlineSync) is not available in the browser,
        // we must use the browser's prompt() function or rely on pre-set input state.
        
        let userInput: string;
        
        // This is still blocking, but relies on the browser's native blocking prompt() call.
        // NOTE: For better UX, a fully asynchronous solution is required, but this is the simplest path.
        if (typeof window !== 'undefined' && typeof window.prompt === 'function') {
             userInput = window.prompt(promptText) || '0'; // Use browser's prompt()
        } else {
             // Fallback for non-browser/Node CLI testing environment (default '0')
             // In a true Node environment, the CLI handles this, so this is just a necessary stub.
             userInput = '0';
        }

        let finalValue: string | number = userInput;

        if (node.castType === 'NUMBER') {
            const num = Number(userInput);
            if (isNaN(num)) {
                throw new Error(`Runtime Error: Expected number input but received non-numeric value: "${userInput}"`);
            }
            finalValue = num;
        }

        env.set(node.targetVariable.name, finalValue);
        
        // Log to internal buffer instead of console.log
        this.outputBuffer.push(`[RUNTIME] INPUT: Stored '${finalValue}' in ${node.targetVariable.name}`);

        return null;
    }

    private executeCollectionClearStatement(node: AST.CollectionClearStatement, env: Environment): any {
        const collectionName = (node.collection as AST.Identifier).name;
        const collection = env.get(collectionName);
        
        if (Array.isArray(collection)) {
            collection.length = 0;
            this.outputBuffer.push(`[RUNTIME] COLLECTION CLEARED: List '${collectionName}'.`);
        } else if (collection instanceof Map) {
            collection.clear();
            this.outputBuffer.push(`[RUNTIME] COLLECTION CLEARED: Map '${collectionName}'.`);
        } else {
            throw new Error(`Runtime Error: Cannot 'clear' non-collection type for '${collectionName}'.`);
        }
        return null;
    }

    private executeListAppendStatement(node: AST.ListAppendStatement, env: Environment): any {
        const collectionName = (node.collection as AST.Identifier).name;
        const list = env.get(collectionName);
        const element = this.evaluate(node.element, env);

        if (!Array.isArray(list)) {
            throw new Error(`Runtime Error: 'append' can only be used on a List, not '${collectionName}'.`);
        }
        
        list.push(element);
        this.outputBuffer.push(`[RUNTIME] LIST APPEND: Added element to List '${collectionName}'.`);
        return null;
    }


    private executeTryCatchStatement(node: AST.TryCatchStatement, env: Environment): any {
        try { this.evaluate(node.tryBody, env); } 
        catch (error) { 
            const catchEnv = new Environment(env);
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            catchEnv.set(node.errorVariable.name, errorMessage);
            this.evaluate(node.catchBody, catchEnv);
        }
        return null;
    }
    
    private executeRoutineDeclaration(node: AST.RoutineDeclaration, env: Environment): any {
        const routine: RoutineType = { parameters: node.parameters, body: node.body, env: env };
        env.set(node.name.name, routine); this.outputBuffer.push(`[RUNTIME] Routine Declared: ${node.name.name}`); return null;
    }
    private executeReturnStatement(node: AST.ReturnStatement, env: Environment): any {
        const value = node.argument ? this.evaluate(node.argument, env) : null;
        return { type: 'RETURN', value: value } as RuntimeValue;
    }
    private executeVariableDeclaration(node: AST.VariableDeclaration, env: Environment): any {
        const value = this.evaluate(node.value, env);
        env.set(node.name.name, value);
        this.outputBuffer.push(`[RUNTIME] SET: ${node.name.name} = ${value instanceof Map ? JSON.stringify(Object.fromEntries(value)) : value}`);
        return null;
    }
    private executeShowStatement(node: AST.ShowStatement, env: Environment): any {
        const outputValue = this.evaluate(node.expression, env);
        this.outputBuffer.push(`[SimpleScript OUTPUT] -> ${outputValue instanceof Map ? JSON.stringify(Object.fromEntries(outputValue)) : outputValue}`);
        return null;
    }
    private executeIfStatement(node: AST.IfStatement, env: Environment): any {
        const testResult = this.evaluate(node.test, env);
        if (testResult === true) { return this.evaluate(node.consequent, env); } 
        else if (node.alternate) { return this.evaluate(node.alternate, env); }
        return null;
    }
    private executeWhileStatement(node: AST.WhileStatement, env: Environment): any {
        let result: any = null;
        while (this.evaluate(node.test, env) === true) {
            result = this.evaluate(node.body, env);
            if (isRuntimeValue(result)) { return result; }
        }
        return null;
    }
    private executeForEachStatement(node: AST.ForEachStatement, env: Environment): any {
        const collection = this.evaluate(node.collection, env);
        if (!Array.isArray(collection)) { throw new Error(`Runtime Error: For each loop requires a List, but received type ${typeof collection}.`); }
        let result: any = null;
        for (const item of collection) {
            const loopEnv = new Environment(env); loopEnv.set(node.item.name, item);
            result = this.evaluate(node.body, loopEnv);
            if (isRuntimeValue(result)) { return result; }
        }
        return null;
    }
    private executeBlockStatement(node: AST.BlockStatement, env: Environment): any {
        let result: any = null;
        for (const statement of node.statements) {
            result = this.evaluate(statement, env);
            if (isRuntimeValue(result)) { return result; }
        }
        return result;
    }

    // =================================================================
    // MAIN DISPATCHER
    // =================================================================

    public evaluate(node: AST.SimpleScriptNode, env: Environment): any {
        switch (node.type) {
            case 'Program': {
                const programNode = node as AST.Program; let result: any = null;
                for (const statement of programNode.body) {
                    result = this.evaluate(statement, env);
                    if (isRuntimeValue(result)) { return result.value; }
                }
                return result;
            }
            // Statements
            case 'InputStatement': return this.executeInputStatement(node as AST.InputStatement, env);
            case 'CollectionClearStatement': return this.executeCollectionClearStatement(node as AST.CollectionClearStatement, env);
            case 'ListAppendStatement': return this.executeListAppendStatement(node as AST.ListAppendStatement, env);
            case 'TryCatchStatement': return this.executeTryCatchStatement(node as AST.TryCatchStatement, env);
            case 'RoutineDeclaration': return this.executeRoutineDeclaration(node as AST.RoutineDeclaration, env);
            case 'ReturnStatement': return this.executeReturnStatement(node as AST.ReturnStatement, env);
            case 'VariableDeclaration': return this.executeVariableDeclaration(node as AST.VariableDeclaration, env);
            case 'ShowStatement': return this.executeShowStatement(node as AST.ShowStatement, env);
            case 'IfStatement': return this.executeIfStatement(node as AST.IfStatement, env);
            case 'WhileStatement': return this.executeWhileStatement(node as AST.WhileStatement, env);
            case 'ForEachStatement': return this.executeForEachStatement(node as AST.ForEachStatement, env);
            // Expressions
            case 'CollectionSizeExpression': return this.evaluateCollectionSizeExpression(node as AST.CollectionSizeExpression, env);
            case 'MapLiteral': return this.evaluateMapLiteral(node as AST.MapLiteral, env);
            case 'MapAccess': return this.evaluateMapAccess(node as AST.MapAccess, env);
            case 'ListLiteral': return this.evaluateListLiteral(node as AST.ListLiteral, env);
            case 'RoutineCall': return this.evaluateRoutineCall(node as AST.RoutineCall, env);
            case 'Literal': return this.evaluateLiteral(node as AST.Literal);
            case 'Identifier': return this.evaluateIdentifier(node as AST.Identifier, env);
            case 'BinaryExpression': return this.evaluateBinaryExpression(node as AST.BinaryExpression, env);
            // Blocks
            case 'BlockStatement': return this.executeBlockStatement(node as AST.BlockStatement, env);
            default: throw new Error(`Runtime Error: Unknown AST node type: ${node.type}`);
        }
    }
}
