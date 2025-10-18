// cli.ts

import { Lexer } from './lexer';
import { Parser } from './parser';
import { Evaluator } from './evaluator';
import { Environment } from './environment';
import * as fs from 'fs';

// Node.js executable header for Linux/macOS
console.log('#!/usr/bin/env node');

/** Main function to run the SimpleScript interpreter pipeline from the CLI. */
function runSimpleScriptCli() {
    // Process arguments: args[0]=node path, args[1]=cli.js path, args[2]=user's file path
    const filePath = process.argv[2];

    if (!filePath) {
        console.error("Usage: simplescript <path/to/your/file.sim>");
        process.exit(1);
    }
    
    console.log(`--- Running SimpleScript: ${filePath} ---`);

    // 1. Load Source Code from File
    let simpleScriptCode: string;
    try {
        simpleScriptCode = fs.readFileSync(filePath, 'utf-8');
    } catch (e) {
        console.error(`FATAL ERROR: Could not read file "${filePath}".`);
        process.exit(1);
    }
    
    try {
        // 2. Lexing and Parsing
        const lexer = new Lexer(simpleScriptCode);
        const tokens = lexer.tokenize();
        const parser = new Parser(tokens);
        const ast = parser.parse(); 

        // 3. Evaluation
        const evaluator = new Evaluator();
        const globalEnv = new Environment();
        evaluator.evaluate(ast, globalEnv);

    } catch (error) {
        // Report all uncaught errors gracefully
        console.error("\n--- PROGRAM HALTED ---");
        console.error(`Error: ${error instanceof Error ? error.message : "An unknown error occurred."}`);
        process.exit(1);
    }
}

runSimpleScriptCli();