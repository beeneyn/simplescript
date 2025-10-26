// simplescript_web.js

// This file is the compiled API gateway for running SimpleScript in the browser.
// NOTE: This assumes that the underlying TypeScript modules (Lexer, Parser, Evaluator)
// have been compiled to standard JavaScript and are available in the browser environment.

// Mock class definitions are used here as placeholders for the actual compiled code.
// In a real build process, these would be the exported classes from index.js.

const SimpleScript = {
    Lexer: class Lexer { /* ... compiled code ... */ },
    Parser: class Parser { /* ... compiled code ... */ },
    Evaluator: class Evaluator { 
        outputBuffer = [];
        evaluate() { /* ... compiled code ... */ }
        getOutput() { return this.outputBuffer; }
    },
    Environment: class Environment { /* ... compiled code ... */ },
    
    // Public run function accessible in the browser console
    run: function(sourceCode) {
        let output = "";
        try {
            const lexer = new SimpleScript.Lexer(sourceCode);
            const tokens = lexer.tokenize();
            
            // Note: debugMode is hardcoded to false for browser runs
            const parser = new SimpleScript.Parser(tokens, false);
            const ast = parser.parse();
            
            const evaluator = new SimpleScript.Evaluator();
            const globalEnv = new SimpleScript.Environment();
            
            evaluator.evaluate(ast, globalEnv);
            
            output = evaluator.getOutput().join('\n');

        } catch (error) {
            output = `[EXECUTION FAILED] Error: ${error.message}`;
        }
        
        return output;
    }
};

// Expose the run function to the global window object
if (typeof window !== 'undefined') {
    window.SimpleScript = SimpleScript;
}

console.log("SimpleScript Web Runtime Loaded.");
