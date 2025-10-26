# **SimpleScript Technical Documentation**

This document provides a comprehensive overview of the SimpleScript syntax, data structures, and runtime features. SimpleScript is designed for maximum readability, relying on English keywords over symbolic notation.

## **1\. Core Syntax and Data Types**

SimpleScript is case-sensitive for keywords that start a line (e.g., If, While, To) but uses lowercase for embedded operators (is, plus).

### **1.1 Variables and Literals**

| Feature | Syntax | Example | Value Type |
| :---- | :---- | :---- | :---- |
| **Assignment** | name is expression | age is 30 | Number (Integer/Float) |
| **String** | "..." or '...' | name is "Alex" | Text |
| **Boolean** | TRUE, FALSE | is\_ready is TRUE | Boolean |
| **Arithmetic** | exp1 \[op\] exp2 | total is val1 plus val2 | Number |

### **1.2 Comparison Operators**

Comparison operators are always multi-word phrases, used within If or While conditions.

| Operator | Syntax | Description |
| :---- | :---- | :---- |
| **Equal To** | is equal to | val1 is equal to val2 |
| **Greater Than** | is greater than | score is greater than 90 |
| **Less Than** | is less than | count is less than 10 |

## **2\. Program Flow and Statements**

### **2.1 Output and Assignment**

| Statement | Syntax | Example |
| :---- | :---- | :---- |
| **Output** | Show expression | Show "Result: " plus result |
| **Grouping** | Parentheses ( ) | result is (10 plus 5\) times 2 |

### **2.2 Conditionals (If/Else)**

Conditional blocks start with a colon : and end with End If.

If score is greater than 90:  
    Show "Grade A"  
End If.

### **2.3 Looping Structures**

All loops start with a colon and terminate with the keywords End Loop.

| Loop Type | Syntax | Example |
| :---- | :---- | :---- |
| **While Loop** | While condition: | While count is less than 5: |
| **For Each Loop** | For each item in list: | For each fruit in fruits: |

### **2.4 Error Handling (Try/Catch)**

SimpleScript uses the Attempt... If Failed structure to gracefully handle runtime errors (e.g., division by zero, accessing undefined variables).

Attempt:  
    result is 100 divided by divisor  
If Failed as error\_message:  
    Show "Error: " plus error\_message  
    result is 0  
End Attempt.

The error\_message variable holds the string description of the exception within the catch block.

## **3\. Routines (Functions)**

Routines are declared globally and encapsulate reusable logic.

### **3.1 Declaration**

A routine declaration uses To to define the name and with for optional parameters. The return value uses GiveBack.

To Calculate\_Tax with base\_price, rate:  
    amount is base\_price times rate  
    GiveBack amount  
End Routine.

### **3.2 Calling**

Routines are called using their name followed by with arguments.

tax is Calculate\_Tax with 500, 0.08  
Show "Tax owed: " plus tax

## **4\. Data Structures**

SimpleScript supports two primary collection types: Lists (ordered arrays) and Maps (unordered key-value pairs).

### **4.1 Lists (Arrays)**

Lists are declared with a colon-separated list of expressions, terminated by a dot in the main program flow.

| Feature | Syntax | Example |
| :---- | :---- | :---- |
| **Declaration** | name is List: exp1, exp2. | names is List: "Alice", "Bob", 42\. |
| **Iteration** | See **For Each Loop** | For each n in names: |

### **4.2 Maps (Dictionaries)**

Maps are declared using key-value pairs separated by is, contained within a declaration terminated by a dot.

| Feature | Syntax | Example |
| :---- | :---- | :---- |
| **Declaration** | name is Map: key is val, ... | user is Map: id is 101, name is "Sue". |
| **Access** | map for key expression | Show user for key "name" |
| **Assignment** | Set map key exp to exp | *Future feature, currently done via identifier assignment* |

