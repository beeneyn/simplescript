![logo](simplescriptfulllogo.svg)

# **The Plain-Text Programming Language**

SimpleScript (.sim) is a modern, plain-text-first programming language built on TypeScript. Its core design philosophy is maximum **readability** and **minimal syntax** (avoiding symbols like semicolons, braces, and parentheses wherever possible).

This repository contains the complete Lexer, Parser, and Evaluator, packaged as an installable npm tool.

## **⚠️ Important Disclaimer: IDE Syntax Errors**

Since SimpleScript uses its own unique keywords and syntax rules, **your Integrated Development Environment (IDE) or text editor will show syntax errors (red underlines) within your .sim files.**

Please **ignore these errors**. They are false alarms because the IDE is trying to interpret SimpleScript using rules for languages like JavaScript or Python. Your code will only be validated when you run the ss command.

## **✨ Features**

* **Plain English Syntax:** Logic flows like written instructions (Show "Hello" instead of console.log("Hello")).  
* **Complete Control Flow:** Includes **If** statements, **While** loops, and **For each** iteration.  
* **Functions (Routines):** Supports reusable code blocks with **To...with** and **GiveBack** (return).  
* **Data Structures:** Supports native **Lists** and **Maps** (dictionaries).  
* **Error Handling:** Implements **Attempt... If Failed** structure for robust runtime execution.

## **📦 Installation**

SimpleScript is available as a global command-line tool via npm.

npm install \-g simplescript-lang

## **🐛 Known Errors**

The core language is feature-complete, but one persistent **Parser bug** prevents the final component from being fully tested.

| Error Code | Location | Description |
| :---- | :---- | :---- |
| **Parsing Block Terminator** | parser.ts (parseBlockStatement) | The parser correctly consumes statements but fails to recognize the two-word block termination marker (If Failed) when transitioning from the tryBody to the catchBody. |
| **Error Message** | N/A | Parser Error: Unexpected token 'End' when expecting a statement. |
| **Status** | Critical | Prevents full testing of the Attempt... If Failed structure. |

We welcome contributions to fix this core parsing bug\!

## **🚀 Usage**

You can execute any SimpleScript file (.sim) directly from your terminal using the ss command.

\# Example: Create a file named 'hello.sim'  
\# Run your program:  
ss hello.sim

## **🤝 Contributing**

We encourage you to clone this repository, debug the control flow in the **parseBlockStatement** method in parser.ts, and submit a pull request\!

1. **Clone the project:** git clone git@github.com:yourusername/simplescript.git  
2. **Install dependencies:** npm install  
3. **Test locally:** Run the built CLI against the buggy example: node dist/cli.js main.sim