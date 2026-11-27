// js/parser.js - Offline rule-based parser

function parseText(text) {
    const lower = text.toLowerCase();
    
    // 1. Determine Action (Income vs Expense)
    let type = 'expense'; // Default
    if (lower.match(/\b(sold|sale|sell|earned|received|income)\b/)) type = 'income';
    if (lower.match(/\b(bought|buy|paid|pay|spent|expense|purchase)\b/)) type = 'expense';

    // 2. Determine Amount (e.g., 200, S$200, 200 SBD)
    // This regex is more robust: it looks for numbers, optionally preceded by S$ or followed by SBD
    const amountMatch = lower.match(/(?:s\$|sbd)\s*(\d+(?:\.\d{1,2})?)|(\d+(?:\.\d{1,2})?)\s*(?:sbd|dollars?)\b|(?:sold|sale|sell|bought|buy|paid|pay|spent|purchase|for)\s+(?:s\$|sbd)?\s*(\d+(?:\.\d{1,2})?)/);
    const rawAmount = amountMatch ? (amountMatch[1] || amountMatch[2] || amountMatch[3]) : null;
    let amount = rawAmount ? parseFloat(rawAmount) : 0;
    if (!amount) {
        const fallbackNumbers = lower.match(/\d+(?:\.\d{1,2})?/g);
        amount = fallbackNumbers ? parseFloat(fallbackNumbers[0]) : 0;
    }

    // 3. Determine Category
    let category = 'Other';
    const categories = {
        'Fish': ['fish', 'tuna', 'mackerel', 'reef'],
        'Kopi': ['kopi', 'coffee', 'tea'],
        'Copra': ['copra', 'coconut', 'oil'],
        'Rice': ['rice', 'grain'],
        'Chicken': ['chicken', 'poultry', 'meat'],
        'Supplies': ['ice', 'bag', 'box', 'string', 'tape'],
        'Rent': ['rent', 'lease', 'shop'],
        'Transport': ['transport', 'bus', 'fuel', 'petrol', 'taxi']
    };

    for (const [cat, keywords] of Object.entries(categories)) {
        // Using word boundary regex to avoid partial matches
        if (keywords.some(kw => new RegExp(`\\b${kw}\\b`, 'i').test(lower))) {
            category = cat;
            break;
        }
    }

    // 4. Determine Date
    let date = new Date().toISOString().split('T')[0];
    if (lower.includes('yesterday')) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        date = yesterday.toISOString().split('T')[0];
    } 

    // Extract description
    let description = text
        .replace(/(sold|sale|sell|earned|received|bought|buy|paid|pay|spent|purchase)/gi, '')
        .replace(/(s\$|sbd)?\s*\d+(?:\.\d{1,2})?\s*(sbd)?/gi, '')
        .replace(/\b(today|yesterday)\b/gi, '')
        .trim();

    if (!description) description = category;

    return {
        type: type,
        amount: amount,
        category: category,
        date: date,
        description: description,
        isValid: amount > 0
    };
}
