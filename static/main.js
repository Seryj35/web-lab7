function priority(operation) {
    if (operation === 'u-' || operation === 'u+') return 3;
    if (operation == '+' || operation == '-') {
        return 1;
    } else {
        return 2;
    }
}

// Проверка, является ли строка str числом.
function isNumeric(str) {
    return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(str);
}

// Проверка, является ли строка str цифрой.
function isDigit(str) {
    return /^\d{1}$/.test(str);
}

// Проверка, является ли строка str оператором.
function isOperation(str) {
    return /^[\+\-\*\/]{1}$/.test(str) || str === "u-" || str === "u+";
}



function tokenize(str) {
    let tokens = [];
    let lastNumber = '';
    for (const char of str) {
        if (isDigit(char) || char == '.') {
            lastNumber += char;
        } else {
            if(lastNumber.length > 0) {
                tokens.push(lastNumber);
                lastNumber = '';
            }
        } 
        if (isOperation(char) || char == '(' || char == ')') {
            tokens.push(char);
        } 
    }
    if (lastNumber.length > 0) {
        tokens.push(lastNumber);
    }
    return tokens;
}

function compile(str) {
    let out = [];
    let stack = [];
    let previous = null;
    for (let token of tokenize(str)) {
        if ((token === "-" || token === "+") && (previous === null || previous === "(" || isOperation(previous))) {
            token = "u" + token;
        }
        if (isNumeric(token)) {
            out.push(token);
        } else if (isOperation(token)) {
            while (stack.length > 0 && isOperation(stack[stack.length - 1]) && (priority(stack[stack.length - 1]) > priority(token) || (priority(stack[stack.length - 1]) === priority(token) && !token.startsWith("u")))) {
                out.push(stack.pop());
            }
            stack.push(token);
        } else if (token == '(') {
            stack.push(token);
        } else if (token == ')') {
            while (stack.length > 0 && stack[stack.length-1] != '(') {
                out.push(stack.pop());
            }
            stack.pop();
        }
        previous = token;
    }
    while (stack.length > 0) {
        out.push(stack.pop());
    }
    return out.join(' ');
}


function evaluate(str) {
    const stack = [];
    for (const token of str.trim().split(/\s+/)) {
        if (isNumeric(token)) {
            stack.push(Number(token));
        } else if (token === 'u-' || token === 'u+') {
            const value = stack.pop();
            stack.push(token === 'u-' ? -value : value);
        } else {
            const right = stack.pop();
            const left = stack.pop();
            switch (token) {
                case '+': stack.push(left + right); break;
                case '-': stack.push(left - right); break;
                case '*': stack.push(left * right); break;
                case '/': stack.push(left / right); break;
            }
        }
    }
    return stack.pop();
}


function clickHandler(event) {
    const key = event.target.closest('button.key');
    if (!key || key.disabled) return;
    const screen = document.querySelector('.screen span');
    if (key.classList.contains('clear')) {
        screen.textContent = '';
        screen.dataset.result = '';
    } else if (key.classList.contains('result')) {
        if (!screen.textContent || screen.dataset.result === 'yes') return;
        const value = evaluate(compile(screen.textContent));
        screen.textContent = Number.isFinite(value) ? value.toFixed(2) : 'Ошибка';
        screen.dataset.result = 'yes';
    } else {
        if (screen.dataset.result === 'yes' && (!key.classList.contains('operation') || screen.textContent === 'Ошибка')) {
            screen.textContent = '';
        }
        screen.dataset.result = '';
        screen.textContent += key.textContent;
    }
}


window.onload = function () {
    document.querySelector('.buttons').addEventListener('click', clickHandler);
}

