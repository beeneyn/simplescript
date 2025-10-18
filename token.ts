// token.ts (FULL UPDATED FILE)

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
    KEYWORD_IF = "KEYWORD_IF",
    KEYWORD_END = "KEYWORD_END",
    
    // Keywords for Routines (Functions)
    KEYWORD_TO = 'KEYWORD_TO',          
    KEYWORD_WITH = 'KEYWORD_WITH',     
    KEYWORD_GIVE_BACK = 'KEYWORD_GIVE_BACK', 
    
    // Keywords for Loops 
    KEYWORD_WHILE = 'KEYWORD_WHILE',
    KEYWORD_FOR = 'KEYWORD_FOR',
    KEYWORD_EACH = 'KEYWORD_EACH',
    KEYWORD_IN = 'KEYWORD_IN',
    KEYWORD_LIST = 'KEYWORD_LIST', 
    
    // Keywords for Maps
    KEYWORD_MAP = 'KEYWORD_MAP', 
    KEYWORD_FOR_KEY_START = 'KEYWORD_FOR_KEY_START', 
    KW_KEY = 'KW_KEY', 
    
    // Keywords for Error Handling (NEW)
    KEYWORD_ATTEMPT = 'KEYWORD_ATTEMPT',
    KEYWORD_IF_FAILED = 'KEYWORD_IF_FAILED',
    KEYWORD_AS = 'KEYWORD_AS',
    
    // Arithmetic Operators
    OP_PLUS = 'OP_PLUS',
    OP_TIMES = 'OP_TIMES',
    OP_DIVIDE = 'OP_DIVIDE',
    
    // Comparison/Compound Parts
    KW_GREATER = 'KW_GREATER',
    KW_THAN = 'KW_THAN',
    KW_BY = 'KW_BY', 
    KW_LESS = 'KW_LESS', 
    
    // Punctuation & Grouping
    COLON = "COLON",
    COMMA = "COMMA",
    DOT = "DOT",
    PAREN_LEFT = 'PAREN_LEFT',
    PAREN_RIGHT = 'PAREN_RIGHT',
    
    // Other
    EOF = "EOF",
    UNKNOWN = "UNKNOWN",
    KW_FAILED = 'KW_FAILED',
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
    
    // Error Handling Keywords (NEW)
    'Attempt': TokenType.KEYWORD_ATTEMPT,
    'Failed': TokenType.KW_FAILED,
    'as': TokenType.KEYWORD_AS,

    // Arithmetic & Comparison
    'plus': TokenType.OP_PLUS, 'times': TokenType.OP_TIMES, 'divided': TokenType.OP_DIVIDE,
    'greater': TokenType.KW_GREATER, 'than': TokenType.KW_THAN, 'by': TokenType.KW_BY,
    'less': TokenType.KW_LESS, 
};