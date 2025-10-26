#!/usr/bin/env node

// cli.ts

import { Lexer } from './lexer';
import { Parser } from './parser';
import { Evaluator } from './evaluator';
import { Environment } from './environment';
import * as fs from 'fs';
import * as path from 'path';

// --- CONFIGURATION ---
// Get package version from package.json dynamically (requires relative path to package.json)
const packageJsonPath = path.resolve(__dirname, '..', 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
const VERSION = packageJson.version;
// ---------------------

/** Main function to run the SimpleScript interpreter pipeline from the CLI. */
function runSimpleScriptCli() {
    const args = process.argv.slice(2);
    
    // --- 1. Handle ss version command ---
    if (args[0] === 'version') {
        console.log(`SimpleScript Version: ${VERSION}`);
        console.log("A simple, plain-text programming language built on TypeScript.");
        console.log("Visit https://github.com/beeneyn/SimpleScript for more information.");
        return;
    }

    const filePath = args.find(arg => !arg.startsWith('--'));
    const isDebugMode = args.includes('--debug');

    if (!filePath) {
        console.error("Usage: ss <path/to/your/file.sim> [--debug]");
        console.error("Try: ss version");
        process.exit(1);
    }
    
    if (isDebugMode) {
        console.log(`[DEBUG MODE ACTIVE] Version ${VERSION}`);
    }
    console.log(`--- Running SimpleScript: ${filePath} ---`);

    // 2. Load Source Code from File
    let simpleScriptCode: string;
    try {
        simpleScriptCode = fs.readFileSync(filePath, 'utf-8');
    } catch (e) {
        console.error(`FATAL ERROR: Could not read file "${filePath}".`);
        process.exit(1);
    }
    
    try {
        // 3. Lexing and Parsing (Pass debugMode flag to Parser)
        const lexer = new Lexer(simpleScriptCode);
        const tokens = lexer.tokenize();
        
        // Pass debug mode to the Parser constructor
        const parser = new Parser(tokens, isDebugMode);
        const ast = parser.parse(); 

        if (isDebugMode) {
             console.log("\n--- GENERATED AST (Debug) ---");
             console.log(JSON.stringify(ast, null, 2));
             console.log("-----------------------------\n");
        }


        // 4. Evaluation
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