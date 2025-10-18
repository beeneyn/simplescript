// index.ts (FULL UPDATED FILE with File I/O)

import { Lexer } from './lexer';
import { Parser } from './parser';
import { Evaluator } from './evaluator';
import { Environment } from './environment';
import * as AST from './ast'; 
import * as fs from 'fs'; // Import Node.js File System module

const SIM_FILE_PATH = 'main.sim'; // The file to be read

/** Main function to run the SimpleScript interpreter pipeline. */
function runSimpleScript() {
    console.log(`--- SIMPLE SCRIPT INTERPRETER v1.0 ---`);

    // 1. Load Source Code from File
    let simpleScriptCode: string;
    try {
        simpleScriptCode = fs.readFileSync(SIM_FILE_PATH, 'utf-8');
        console.log(`\nSource File: ${SIM_FILE_PATH}`);
    } catch (e) {
        console.error(`\nFATAL ERROR: Could not read file "${SIM_FILE_PATH}".`);
        console.error(`Please ensure ${SIM_FILE_PATH} exists in the root directory.`);
        return;
    }
    
    console.log(`\nSource Code:\n${simpleScriptCode}`);

    try {
        // 2. Lexing Phase (Tokenization)
        const lexer = new Lexer(simpleScriptCode);
        const tokens = lexer.tokenize();
        
        // 3. Parsing Phase (AST Generation)
        const parser = new Parser(tokens);
        const ast: AST.Program = parser.parse(); 

        console.log("\n--- ABSTRACT SYNTAX TREE (AST) ---");
        console.log(JSON.stringify(ast, null, 2));

        // 4. Evaluation Phase (Execution)
        console.log("\n--- PROGRAM EXECUTION ---");
        
        const evaluator = new Evaluator();
        const globalEnv = new Environment();

        // The known error will trigger here, which is the exact behavior we want for a bug report.
        evaluator.evaluate(ast, globalEnv);

        console.log("\n--- EXECUTION FINISHED ---");
        
    } catch (error) {
        // This catches the known Parser error and prints the useful message.
        console.error("\n--- PROGRAM HALTED (UNCAUGHT PARSER/RUNTIME ERROR) ---");
        console.error(error instanceof Error ? error.message : "An unknown error occurred.");
    }
}

runSimpleScript();