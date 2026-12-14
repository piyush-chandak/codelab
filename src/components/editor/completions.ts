import {
  Completion,
  CompletionContext,
  CompletionResult,
  snippetCompletion,
} from '@codemirror/autocomplete';

interface MethodSpec {
  label: string;
  detail: string;
  info: string;
  template?: string;
  type?: 'method' | 'property' | 'function' | 'class' | 'keyword';
}

function toCompletions(specs: MethodSpec[]): Completion[] {
  return specs.map((spec) => {
    if (spec.template) {
      return snippetCompletion(spec.template, {
        label: spec.label,
        detail: spec.detail,
        info: spec.info,
        type: spec.type ?? 'method',
      });
    }
    return {
      label: spec.label,
      detail: spec.detail,
      info: spec.info,
      type: spec.type ?? 'method',
    };
  });
}

const CONSOLE_METHODS: MethodSpec[] = [
  { label: 'log', detail: '(...data)', info: 'Outputs a message to the console.', template: 'log(${})' },
  { label: 'table', detail: '(tabularData)', info: 'Displays tabular data as a table.', template: 'table(${})' },
  { label: 'info', detail: '(...data)', info: 'Outputs an informational message.', template: 'info(${})' },
  { label: 'warn', detail: '(...data)', info: 'Outputs a warning message.', template: 'warn(${})' },
  { label: 'error', detail: '(...data)', info: 'Outputs an error message.', template: 'error(${})' },
  { label: 'clear', detail: '()', info: 'Clears the console.', template: 'clear()' },
  { label: 'time', detail: '(label)', info: 'Starts a timer.', template: 'time(${})' },
  { label: 'timeEnd', detail: '(label)', info: 'Stops a timer and logs elapsed time.', template: 'timeEnd(${})' },
];

const MATH_METHODS: MethodSpec[] = [
  { label: 'max', detail: '(...values)', info: 'Returns the largest of zero or more numbers.', template: 'max(${})' },
  { label: 'min', detail: '(...values)', info: 'Returns the smallest of zero or more numbers.', template: 'min(${})' },
  { label: 'floor', detail: '(x)', info: 'Returns the largest integer <= x.', template: 'floor(${})' },
  { label: 'ceil', detail: '(x)', info: 'Returns the smallest integer >= x.', template: 'ceil(${})' },
  { label: 'round', detail: '(x)', info: 'Returns x rounded to the nearest integer.', template: 'round(${})' },
  { label: 'abs', detail: '(x)', info: 'Returns the absolute value of x.', template: 'abs(${})' },
  { label: 'pow', detail: '(base, exp)', info: 'Returns base to the exponent power.', template: 'pow(${}, ${})' },
  { label: 'sqrt', detail: '(x)', info: 'Returns the square root of x.', template: 'sqrt(${})' },
  { label: 'trunc', detail: '(x)', info: 'Returns the integer part of x.', template: 'trunc(${})' },
  { label: 'random', detail: '()', info: 'Returns a pseudo-random number in [0, 1).', template: 'random()' },
  { label: 'sign', detail: '(x)', info: 'Returns the sign of x (-1, 0, or 1).', template: 'sign(${})' },
  { label: 'PI', detail: 'number', info: 'Ratio of circumference to diameter (~3.14159).', type: 'property' },
];

const OBJECT_METHODS: MethodSpec[] = [
  { label: 'keys', detail: '(obj)', info: 'Returns an array of own enumerable property names.', template: 'keys(${})' },
  { label: 'values', detail: '(obj)', info: 'Returns an array of own enumerable property values.', template: 'values(${})' },
  { label: 'entries', detail: '(obj)', info: 'Returns an array of [key, value] pairs.', template: 'entries(${})' },
  { label: 'fromEntries', detail: '(iterable)', info: 'Transforms a list of key-value pairs into an object.', template: 'fromEntries(${})' },
  { label: 'assign', detail: '(target, ...sources)', info: 'Copies own enumerable properties to target.', template: 'assign(${}, ${})' },
  { label: 'hasOwn', detail: '(obj, prop)', info: 'Returns true if obj has the specified own property.', template: 'hasOwn(${}, ${})' },
  { label: 'freeze', detail: '(obj)', info: 'Freezes an object so properties cannot be changed.', template: 'freeze(${})' },
];

const JSON_METHODS: MethodSpec[] = [
  { label: 'parse', detail: '(text)', info: 'Parses a JSON string into a JavaScript value.', template: 'parse(${})' },
  { label: 'stringify', detail: '(value, replacer?, space?)', info: 'Converts a JavaScript value to a JSON string.', template: 'stringify(${})' },
];

const PROMISE_METHODS: MethodSpec[] = [
  { label: 'all', detail: '(iterable)', info: 'Resolves when all promises resolve, or rejects on first failure.', template: 'all(${})' },
  { label: 'allSettled', detail: '(iterable)', info: 'Resolves after all promises settle with status objects.', template: 'allSettled(${})' },
  { label: 'race', detail: '(iterable)', info: 'Settles as soon as the first promise settles.', template: 'race(${})' },
  { label: 'any', detail: '(iterable)', info: 'Resolves as soon as any promise fulfills.', template: 'any(${})' },
  { label: 'resolve', detail: '(value)', info: 'Returns a Promise resolved with the given value.', template: 'resolve(${})' },
  { label: 'reject', detail: '(reason)', info: 'Returns a Promise rejected with the given reason.', template: 'reject(${})' },
];

const DOCUMENT_METHODS: MethodSpec[] = [
  { label: 'getElementById', detail: '(id)', info: 'Returns the element with the specified ID.', template: 'getElementById(\'${}\')' },
  { label: 'querySelector', detail: '(selector)', info: 'Returns the first element matching the CSS selector.', template: 'querySelector(\'${}\')' },
  { label: 'querySelectorAll', detail: '(selector)', info: 'Returns a NodeList of elements matching the selector.', template: 'querySelectorAll(\'${}\')' },
  { label: 'createElement', detail: '(tagName)', info: 'Creates an HTML element specified by tagName.', template: 'createElement(\'${}\')' },
  { label: 'addEventListener', detail: '(type, listener)', info: 'Registers an event handler on the document.', template: 'addEventListener(\'${}\', (${}) => {\n  ${}\n})' },
];

const ARRAY_STATIC_METHODS: MethodSpec[] = [
  { label: 'isArray', detail: '(value)', info: 'Determines whether the passed value is an Array.', template: 'isArray(${})' },
  { label: 'from', detail: '(iterable, mapFn?)', info: 'Creates a new Array from an array-like or iterable.', template: 'from(${})' },
  { label: 'of', detail: '(...items)', info: 'Creates a new Array instance from a variable number of arguments.', template: 'of(${})' },
];

const PROTOTYPE_METHODS: MethodSpec[] = [
  // Array & collection methods
  { label: 'map', detail: '(fn)', info: 'Creates a new array populated with results of calling fn.', template: 'map((${item}) => ${})' },
  { label: 'filter', detail: '(fn)', info: 'Creates a shallow copy filtered to elements passing the test.', template: 'filter((${item}) => ${})' },
  { label: 'reduce', detail: '(fn, init)', info: 'Executes a reducer function on each element, returning a single value.', template: 'reduce((acc, ${item}) => ${}, ${0})' },
  { label: 'forEach', detail: '(fn)', info: 'Executes a provided function once for each array element.', template: 'forEach((${item}) => {\n  ${}\n})' },
  { label: 'find', detail: '(fn)', info: 'Returns the first element satisfying the testing function.', template: 'find((${item}) => ${})' },
  { label: 'findIndex', detail: '(fn)', info: 'Returns the index of the first element satisfying the test.', template: 'findIndex((${item}) => ${})' },
  { label: 'some', detail: '(fn)', info: 'Tests whether at least one element passes the test.', template: 'some((${item}) => ${})' },
  { label: 'every', detail: '(fn)', info: 'Tests whether all elements pass the test.', template: 'every((${item}) => ${})' },
  { label: 'includes', detail: '(value)', info: 'Determines whether an array or string contains a value.', template: 'includes(${})' },
  { label: 'indexOf', detail: '(value)', info: 'Returns the first index at which a given element is found.', template: 'indexOf(${})' },
  { label: 'push', detail: '(...items)', info: 'Adds one or more elements to the end of an array.', template: 'push(${})' },
  { label: 'pop', detail: '()', info: 'Removes and returns the last element from an array.', template: 'pop()' },
  { label: 'shift', detail: '()', info: 'Removes and returns the first element from an array.', template: 'shift()' },
  { label: 'unshift', detail: '(...items)', info: 'Adds one or more elements to the beginning of an array.', template: 'unshift(${})' },
  { label: 'slice', detail: '(start?, end?)', info: 'Returns a shallow copy of a portion of an array or string.', template: 'slice(${})' },
  { label: 'splice', detail: '(start, deleteCount?, ...items)', info: 'Changes contents of an array by removing/replacing elements.', template: 'splice(${})' },
  { label: 'sort', detail: '(compareFn?)', info: 'Sorts the elements of an array in place.', template: 'sort((a, b) => ${a - b})' },
  { label: 'reverse', detail: '()', info: 'Reverses an array in place.', template: 'reverse()' },
  { label: 'join', detail: '(separator?)', info: 'Joins all elements of an array into a string.', template: 'join(\'${}\')' },
  { label: 'flat', detail: '(depth?)', info: 'Creates a new array with all sub-array elements concatenated.', template: 'flat(${})' },
  { label: 'flatMap', detail: '(fn)', info: 'Maps each element using a function, then flattens by 1 level.', template: 'flatMap((${item}) => ${})' },
  { label: 'at', detail: '(index)', info: 'Takes an integer (supports negative) and returns the item.', template: 'at(${})' },
  // String methods
  { label: 'split', detail: '(separator)', info: 'Splits a string into an array of substrings.', template: 'split(\'${}\')' },
  { label: 'trim', detail: '()', info: 'Removes whitespace from both ends of a string.', template: 'trim()' },
  { label: 'replace', detail: '(pattern, replacement)', info: 'Returns a new string with matches replaced.', template: 'replace(${}, ${})' },
  { label: 'replaceAll', detail: '(pattern, replacement)', info: 'Replaces all matches of a pattern.', template: 'replaceAll(${}, ${})' },
  { label: 'startsWith', detail: '(search)', info: 'Determines whether a string begins with the characters.', template: 'startsWith(\'${}\')' },
  { label: 'endsWith', detail: '(search)', info: 'Determines whether a string ends with the characters.', template: 'endsWith(\'${}\')' },
  { label: 'toLowerCase', detail: '()', info: 'Returns the string converted to lower case.', template: 'toLowerCase()' },
  { label: 'toUpperCase', detail: '()', info: 'Returns the string converted to upper case.', template: 'toUpperCase()' },
  { label: 'substring', detail: '(start, end?)', info: 'Returns the part of the string between start and end.', template: 'substring(${})' },
  { label: 'charAt', detail: '(index)', info: 'Returns the character at the specified index.', template: 'charAt(${})' },
  { label: 'charCodeAt', detail: '(index)', info: 'Returns the UTF-16 code unit at the given index.', template: 'charCodeAt(${})' },
  { label: 'padStart', detail: '(targetLength, padString?)', info: 'Pads the current string from the start.', template: 'padStart(${})' },
  { label: 'padEnd', detail: '(targetLength, padString?)', info: 'Pads the current string from the end.', template: 'padEnd(${})' },
  { label: 'match', detail: '(regexp)', info: 'Retrieves the result of matching a string against a regex.', template: 'match(${})' },
  // Map / Set methods
  { label: 'get', detail: '(key)', info: 'Returns the value associated with the key in a Map.', template: 'get(${})' },
  { label: 'set', detail: '(key, value)', info: 'Sets the value for the key in a Map.', template: 'set(${}, ${})' },
  { label: 'has', detail: '(key)', info: 'Returns a boolean indicating whether an element exists.', template: 'has(${})' },
  { label: 'add', detail: '(value)', info: 'Appends a new element to a Set.', template: 'add(${})' },
  { label: 'delete', detail: '(key)', info: 'Removes the specified element from a Map or Set.', template: 'delete(${})' },
  { label: 'clear', detail: '()', info: 'Removes all elements from a Map or Set.', template: 'clear()' },
  // Promise & DOM instance methods
  { label: 'then', detail: '(onFulfilled, onRejected?)', info: 'Appends fulfillment and rejection handlers to a Promise.', template: 'then((${res}) => ${})' },
  { label: 'catch', detail: '(onRejected)', info: 'Appends a rejection handler callback to a Promise.', template: 'catch((${err}) => ${})' },
  { label: 'finally', detail: '(onFinally)', info: 'Appends a handler called when the Promise settles.', template: 'finally(() => ${})' },
  { label: 'addEventListener', detail: '(type, listener)', info: 'Attaches an event handler to the element.', template: 'addEventListener(\'${}\', (${e}) => {\n  ${}\n})' },
  { label: 'textContent', detail: 'string', info: 'Gets or sets the text content of a node.', type: 'property' },
  { label: 'innerHTML', detail: 'string', info: 'Gets or sets the HTML markup contained within the element.', type: 'property' },
  { label: 'classList', detail: 'DOMTokenList', info: 'Live collection of class attributes of the element.', type: 'property' },
  { label: 'length', detail: 'number', info: 'Number of elements in array or characters in string.', type: 'property' },
  { label: 'size', detail: 'number', info: 'Number of elements in a Map or Set.', type: 'property' },
  { label: 'toString', detail: '()', info: 'Returns a string representing the object.', template: 'toString()' },
  { label: 'toFixed', detail: '(digits?)', info: 'Formats a number using fixed-point notation.', template: 'toFixed(${2})' },
];

const GLOBAL_COMPLETIONS: Completion[] = toCompletions([
  { label: 'console', detail: 'Console', info: 'Browser/Worker debugging console.', type: 'class' },
  { label: 'Math', detail: 'Math', info: 'Built-in mathematical constants and functions.', type: 'class' },
  { label: 'Object', detail: 'ObjectConstructor', info: 'Built-in Object utilities.', type: 'class' },
  { label: 'Array', detail: 'ArrayConstructor', info: 'Built-in Array constructor and utilities.', type: 'class' },
  { label: 'JSON', detail: 'JSON', info: 'JSON parsing and serialization.', type: 'class' },
  { label: 'Promise', detail: 'PromiseConstructor', info: 'Asynchronous Promise constructor and combinators.', type: 'class' },
  { label: 'Map', detail: 'MapConstructor', info: 'Key-value collection preserving insertion order.', template: 'new Map()', type: 'class' },
  { label: 'Set', detail: 'SetConstructor', info: 'Collection of unique values.', template: 'new Set()', type: 'class' },
  { label: 'WeakMap', detail: 'WeakMapConstructor', info: 'Weakly held object-keyed map.', template: 'new WeakMap()', type: 'class' },
  { label: 'WeakSet', detail: 'WeakSetConstructor', info: 'Weakly held object set.', template: 'new WeakSet()', type: 'class' },
  { label: 'Number', detail: 'NumberConstructor', info: 'Numeric wrapper and utilities.', type: 'class' },
  { label: 'String', detail: 'StringConstructor', info: 'String wrapper and utilities.', type: 'class' },
  { label: 'Date', detail: 'DateConstructor', info: 'Date and time utilities.', type: 'class' },
  { label: 'RegExp', detail: 'RegExpConstructor', info: 'Regular expression constructor.', type: 'class' },
  { label: 'Error', detail: 'ErrorConstructor', info: 'Standard Error constructor.', template: 'new Error(\'${}\')', type: 'class' },
  { label: 'document', detail: 'Document', info: 'DOM document object.', type: 'property' },
  { label: 'window', detail: 'Window', info: 'Global browser window object.', type: 'property' },
  { label: 'fetch', detail: '(input, init?)', info: 'Starts fetching a resource from the network.', template: 'fetch(\'${}\')', type: 'function' },
  { label: 'setTimeout', detail: '(handler, timeout?)', info: 'Sets a timer that executes a function after delay.', template: 'setTimeout(() => {\n  ${}\n}, ${100})', type: 'function' },
  { label: 'setInterval', detail: '(handler, timeout?)', info: 'Repeatedly calls a function with a fixed delay.', template: 'setInterval(() => {\n  ${}\n}, ${1000})', type: 'function' },
  { label: 'parseInt', detail: '(string, radix?)', info: 'Parses a string argument and returns an integer.', template: 'parseInt(${}, 10)', type: 'function' },
  { label: 'parseFloat', detail: '(string)', info: 'Parses an argument and returns a floating-point number.', template: 'parseFloat(${})', type: 'function' },
  { label: 'structuredClone', detail: '(value)', info: 'Creates a deep clone of a given value.', template: 'structuredClone(${})', type: 'function' },
  { label: 'function', detail: 'declaration', info: 'Declare a function.', template: 'function ${name}(${params}) {\n  ${}\n}', type: 'keyword' },
  { label: 'async function', detail: 'declaration', info: 'Declare an async function.', template: 'async function ${name}(${params}) {\n  ${}\n}', type: 'keyword' },
]);

const MEMBER_MAP: Record<string, Completion[]> = {
  console: toCompletions(CONSOLE_METHODS),
  Math: toCompletions(MATH_METHODS),
  Object: toCompletions(OBJECT_METHODS),
  JSON: toCompletions(JSON_METHODS),
  Promise: toCompletions(PROMISE_METHODS),
  document: toCompletions(DOCUMENT_METHODS),
  Array: toCompletions(ARRAY_STATIC_METHODS),
};

const ALL_PROTOTYPE_COMPLETIONS = toCompletions(PROTOTYPE_METHODS);

export function jsMethodCompletionSource(
  context: CompletionContext,
): CompletionResult | null {
  // Check if completing after a dot: e.g. `arr.ma` or `console.`
  const memberMatch = context.matchBefore(/([a-zA-Z_$][\w$]*|\)|\]|['"`])\.\w*$/);
  if (memberMatch) {
    const dotIndex = memberMatch.text.lastIndexOf('.');
    const receiver = memberMatch.text.slice(0, dotIndex);
    const from = memberMatch.from + dotIndex + 1;

    const specific = MEMBER_MAP[receiver];
    return {
      from,
      options: specific ?? ALL_PROTOTYPE_COMPLETIONS,
      validFor: /^\w*$/,
    };
  }

  // Top-level word completion
  const word = context.matchBefore(/[a-zA-Z_$][\w$]*/);
  if (!word || (word.from === word.to && !context.explicit)) {
    return null;
  }

  return {
    from: word.from,
    options: GLOBAL_COMPLETIONS,
    validFor: /^[a-zA-Z_$][\w$]*$/,
  };
}
