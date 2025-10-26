// token.ts (FULL UPDATED FILE - Advanced Collections)

// Define all the token types
export enum TokenType {
    // Data Types / Literals
    NUMBER = "NUMBER",
    STRING = "STRING",
    IDENTIFIER = "IDENTIFIER",
    
    // Boolean Literals
    KEYWORD_TRUE = 'KEYWORD_TRUE',
    KEYWORD_FALSE = 'KEYWORD_FALSE',
    
    // Keywords (Assignment, Output, Control Flow)
    KEYWORD_IS = "KEYWORD_IS",
    KEYWORD_SHOW = "KEYWORD_SHOW",
    KEYWORD_IF = 'KEYWORD_IF',      // Standard If
    KEYWORD_END = "KEYWORD_END",
    
    // Keywords for Routines (Functions)
    KEYWORD_TO = 'KEYWORD_TO',          
    KEYWORD_WITH = 'KEYWORD_WITH',     
    KEYWORD_GIVE_BACK = 'KEYWORD_GIVE_BACK', 
    
    // Keywords for Loops 
    KEYWORD_WHILE = 'KEYWORD_WHILE',
    KEYWORD_FOR = 'KEYWORD_FOR', // Loop start
    KEYWORD_EACH = 'KEYWORD_EACH',
    KEYWORD_IN = 'KEYWORD_IN', // Used for 'For each' and now 'in' check
    KEYWORD_LIST = 'KEYWORD_LIST', 
    
    // Keywords for Maps
    KEYWORD_MAP = 'KEYWORD_MAP', 
    KEYWORD_FOR_KEY_START = 'KEYWORD_FOR_KEY_START', // 'for' in map access
    KW_KEY = 'KW_KEY', 
    
    // Keywords for Error Handling
    KEYWORD_ATTEMPT = 'KEYWORD_ATTEMPT',
    KEYWORD_WHEN = 'KEYWORD_WHEN', 
    KEYWORD_AS = 'KEYWORD_AS',
    KW_FAILED = 'KW_FAILED',
    
    // Keywords for Input Prompting
    KEYWORD_INPUT = 'KEYWORD_INPUT',
    
    // Keywords for Collection Methods (UPDATED)
    KEYWORD_SIZE = 'KEYWORD_SIZE',
    KEYWORD_OF = 'KEYWORD_OF',
    KEYWORD_CLEAR = 'KEYWORD_CLEAR',
    KEYWORD_APPEND = 'KEYWORD_APPEND',
    KEYWORD_KEYS = 'KEYWORD_KEYS', // NEW: For 'keys of'
    
    // Arithmetic Operators
    OP_PLUS = 'OP_PLUS',
    OP_TIMES = 'OP_TIMES',
    OP_DIVIDE = 'OP_DIVIDE',
    OP_MINUS = 'OP_MINUS',
    
    // Comparison/Compound Parts
    KW_GREATER = 'KW_GREATER',
    KW_THAN = 'KW_THAN',
    KW_BY = 'KW_BY', 
    KW_LESS = 'KW_LESS', 
    KW_EQUAL = 'KW_EQUAL',
    KW_TO = 'KW_TO',
    
    // Punctuation & Grouping
    COLON = "COLON",
    COMMA = "COMMA",
    DOT = "DOT",
    PAREN_LEFT = 'PAREN_LEFT',
    PAREN_RIGHT = 'PAREN_RIGHT',
    
    // Other
    EOF = "EOF",
    UNKNOWN = "UNKNOWN"
}

// Define the Token Interface
export interface Token {
    type: TokenType;
    value: string | number | null;
    line: number;
    column: number;
}

// Keyword Map for quick lookup by the Lexer
export const KEYWORDS: { [key: string]: TokenType } = {
    // Boolean Literals
    'TRUE': TokenType.KEYWORD_TRUE,
    'FALSE': TokenType.KEYWORD_FALSE,

    // Core Keywords
    'is': TokenType.KEYWORD_IS,
    'Show': TokenType.KEYWORD_SHOW,
    'If': TokenType.KEYWORD_IF, 
    'End': TokenType.KEYWORD_END,
    
    // Routine Keywords
    'To': TokenType.KEYWORD_TO, 'with': TokenType.KEYWORD_WITH, 'GiveBack': TokenType.KEYWORD_GIVE_BACK,
    
    // Loop Keywords
    'While': TokenType.KEYWORD_WHILE, 'For': TokenType.KEYWORD_FOR, 'each': TokenType.KEYWORD_EACH, 'in': TokenType.KEYWORD_IN, 'List': TokenType.KEYWORD_LIST,
    
    // Map Keywords
    'Map': TokenType.KEYWORD_MAP, 'for': TokenType.KEYWORD_FOR_KEY_START, 'key': TokenType.KW_KEY,
    
    // Error Handling Keywords
    'Attempt': TokenType.KEYWORD_ATTEMPT, 'When': TokenType.KEYWORD_WHEN, 'Failed': TokenType.KW_FAILED, 'as': TokenType.KEYWORD_AS,
    
    // Input Prompting (NEW)
    'Input': TokenType.KEYWORD_INPUT,

    // Collection Method Keywords (UPDATED)
    'size': TokenType.KEYWORD_SIZE,
    'of': TokenType.KEYWORD_OF,
    'clear': TokenType.KEYWORD_CLEAR,
    'append': TokenType.KEYWORD_APPEND,
    'keys': TokenType.KEYWORD_KEYS, // NEW: For 'keys of'

    // Arithmetic & Comparison
    'plus': TokenType.OP_PLUS, 'times': TokenType.OP_TIMES, 'divided': TokenType.OP_DIVIDE,
    'minus': TokenType.OP_MINUS, 
    'greater': TokenType.KW_GREATER, 'than': TokenType.KW_THAN, 'by': TokenType.KW_BY,
    'less': TokenType.KW_LESS, 'equal': TokenType.KW_EQUAL,
    'to': TokenType.KW_TO,
};
