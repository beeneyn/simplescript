// index.ts (SimpleScript Public API Module)

import { Lexer } from './lexer';
import { Parser } from './parser';
import { Evaluator } from './evaluator';
import { Environment } from './environment';
import * as fs from 'fs'; 
import * as path from 'path';

/**
 * Executes a SimpleScript program from a string source code.
 * @param sourceCode The SimpleScript source code as a string.
 * @param options Configuration options (e.g., debug mode).
 * @returns The final state of the global environment.
 */
export function run(sourceCode: string, options: { debugMode?: boolean } = {}) {
    const isDebugMode = options.debugMode || false;

    try {
        // 1. Lexing
        const lexer = new Lexer(sourceCode);
        const tokens = lexer.tokenize();
        
        // 2. Parsing
        const parser = new Parser(tokens, isDebugMode);
        const ast = parser.parse(); 

        if (isDebugMode) {
            console.log("\n--- GENERATED AST (Debug) ---");
            console.log(JSON.stringify(ast, null, 2));
            console.log("-----------------------------\n");
        }

        // 3. Evaluation
        const evaluator = new Evaluator();
        const globalEnv = new Environment();
        evaluator.evaluate(ast, globalEnv);

        return { success: true, environment: globalEnv };

    } catch (error) {
        console.error("\n--- EXECUTION FAILED ---");
        throw new Error(`SimpleScript Execution Error: ${error instanceof Error ? error.message : String(error)}`);
    }
}

/** * Executes the program when run directly from the CLI (e.g., via 'ss').
 * The CLI logic remains in cli.ts.
 * We include a simple self-test here for demonstration.
 */
if (process.env.NODE_ENV !== 'production' && process.argv[1].endsWith('index.ts')) {
    const testCode = `Show "Module initialized. Ready for API calls."`;
    try {
        run(testCode);
    } catch (e) {
        // Ignore initialization error
    }
}
