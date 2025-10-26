// environment.ts

import * as AST from './ast';

// Define the type for the runtime memory store
export type EnvironmentStore = Map<string, any>; 

// Defines the callable object stored in the environment
export interface RoutineType {
    parameters: AST.Identifier[];
    body: AST.BlockStatement;
    env: Environment; // Capture the lexical scope
}

// Runtime value that signals control flow (like a function returning)
export interface RuntimeValue {
    type: 'RETURN';
    value: any;
}

// Type check helper
export function isRuntimeValue(value: any): value is RuntimeValue {
    return typeof value === 'object' && value !== null && (value as RuntimeValue).type === 'RETURN';
}

/** Manages variable storage and scope for SimpleScript. */
export class Environment {
    private store: EnvironmentStore = new Map();
    private parent: Environment | null = null; 

    constructor(parent: Environment | null = null, initialBindings: Record<string, any> = {}) {
        this.parent = parent;
        for (const key in initialBindings) {
            this.store.set(key, initialBindings[key]);
        }
    }

    /** Finds the environment where a variable is defined. */
    public resolve(name: string): Environment | null {
        if (this.store.has(name)) {
            return this;
        }
        if (this.parent) {
            return this.parent.resolve(name);
        }
        return null;
    }

    /** Sets a variable, searching parent scopes if the variable exists there. 
     * If not found, it sets the variable in the current local scope. 
     * (Standard lexical scoping rule).
     */
    public set(name: string, value: any): any {
        const scope = this.resolve(name);
        
        // If the variable exists in a parent scope, update that scope.
        if (scope) {
            scope.store.set(name, value);
            return value;
        }

        // Otherwise, set it in the current scope (new declaration).
        this.store.set(name, value);
        return value;
    }

    /** Finds a variable, checking parent scopes if necessary. */
    public get(name: string): any {
        const scope = this.resolve(name);
        if (scope) {
            return scope.store.get(name);
        }
        throw new Error(`Runtime Error: Variable '${name}' is not defined.`);
    }

    /** Checks if a variable exists in the current scope. */
    public has(name: string): boolean {
        return this.store.has(name);
    }
}
