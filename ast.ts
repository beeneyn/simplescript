// ast.ts (FULL UPDATED FILE)

/** The base interface for all nodes in the SimpleScript AST. */
export interface ASTNode {
    type: string;
}

// =================================================================
// 1. TOP LEVEL & STATEMENTS (Executable Commands)
// =================================================================

export interface Program extends ASTNode { type: 'Program'; body: Statement[]; }
export interface Statement extends ASTNode {}
export interface BlockStatement extends Statement { type: 'BlockStatement'; statements: Statement[]; }
export interface VariableDeclaration extends Statement { type: 'VariableDeclaration'; name: Identifier; value: Expression; }
export interface ShowStatement extends Statement { type: 'ShowStatement'; expression: Expression; }

// =================================================================
// Error Handling (NEW)
// =================================================================

/** Represents the 'Attempt Block If Failed as var Block End Attempt' structure. */
export interface TryCatchStatement extends Statement {
    type: 'TryCatchStatement';
    tryBody: BlockStatement;
    catchBody: BlockStatement;
    errorVariable: Identifier;
}

// =================================================================
// 2. CONTROL FLOW & LOOPS
// =================================================================

export interface IfStatement extends Statement { type: 'IfStatement'; test: Expression; consequent: BlockStatement; alternate: BlockStatement | null; }
export interface WhileStatement extends Statement { type: 'WhileStatement'; test: Expression; body: BlockStatement; }
export interface ForEachStatement extends Statement { type: 'ForEachStatement'; item: Identifier; collection: Expression; body: BlockStatement; }

// =================================================================
// 3. ROUTINES (Functions)
// =================================================================

export interface RoutineDeclaration extends Statement { type: 'RoutineDeclaration'; name: Identifier; parameters: Identifier[]; body: BlockStatement; }
export interface RoutineCall extends Expression { type: 'RoutineCall'; callee: Identifier; arguments: Expression[]; }
export interface ReturnStatement extends Statement { type: 'ReturnStatement'; argument: Expression | null; }

// =================================================================
// 4. EXPRESSIONS (Values and Operations)
// =================================================================

export interface Expression extends ASTNode {}
export interface Literal extends Expression { type: 'Literal'; value: string | number | boolean; }
export interface Identifier extends Expression { type: 'Identifier'; name: string; }
export interface BinaryExpression extends Expression { type: 'BinaryExpression'; operator: string; left: Expression; right: Expression; }
export interface ListLiteral extends Expression { type: 'ListLiteral'; elements: Expression[]; }
export interface MapLiteral extends Expression { type: 'MapLiteral'; properties: MapProperty[]; }
export interface MapProperty extends ASTNode { type: 'MapProperty'; key: string; value: Expression; }
export interface MapAccess extends Expression { type: 'MapAccess'; map: Expression; key: Expression; }

// Re-export all interfaces for easy use in the Parser and Interpreter
export type SimpleScriptNode = Program | Statement | Expression;