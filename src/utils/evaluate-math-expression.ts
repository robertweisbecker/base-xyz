export type MathExpressionFailureReason = "empty" | "syntax" | "division-by-zero" | "non-finite";

export type MathExpressionResult =
	{ ok: true; value: number } | { ok: false; reason: MathExpressionFailureReason };

/** Nested parentheses and unary signs beyond this depth are a syntax failure. */
const MAX_NEST_DEPTH = 64;

/** Numbers (with optional exponent), operators, parentheses, or any other single character. */
const TOKEN_PATTERN = /(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|\S/g;

class MathExpressionFailure extends Error {
	reason: MathExpressionFailureReason;
	constructor(reason: MathExpressionFailureReason) {
		super(reason);
		this.reason = reason;
	}
}

function fail(reason: MathExpressionFailureReason): never {
	throw new MathExpressionFailure(reason);
}

/**
 * Evaluate an arithmetic expression supporting decimals, whitespace, unary
 * signs, the four binary operators, and parentheses. Never uses `eval`.
 */
export function evaluateMathExpression(expression: string): MathExpressionResult {
	const tokens = expression.match(TOKEN_PATTERN) ?? [];
	if (tokens.length === 0) return { ok: false, reason: "empty" };
	let index = 0;
	let depth = 0;

	const nested = (parse: () => number) => {
		depth += 1;
		if (depth > MAX_NEST_DEPTH) fail("syntax");
		const value = parse();
		depth -= 1;
		return value;
	};

	const parseExpression = (): number => {
		let left = parseTerm();
		while (tokens[index] === "+" || tokens[index] === "-") {
			const operator = tokens[index++];
			const right = parseTerm();
			left = operator === "+" ? left + right : left - right;
		}
		return left;
	};

	const parseTerm = (): number => {
		let left = parseFactor();
		while (tokens[index] === "*" || tokens[index] === "/") {
			const operator = tokens[index++];
			const right = parseFactor();
			if (operator === "/" && right === 0) fail("division-by-zero");
			left = operator === "*" ? left * right : left / right;
		}
		return left;
	};

	const parseFactor = (): number => {
		const token = tokens[index++];
		if (token === "+" || token === "-") {
			const operand = nested(parseFactor);
			return token === "-" ? -operand : operand;
		}
		if (token === "(") {
			const value = nested(parseExpression);
			if (tokens[index++] !== ")") fail("syntax");
			return value;
		}
		const value = Number(token);
		return token === undefined || Number.isNaN(value) ? fail("syntax") : value;
	};

	try {
		const value = parseExpression();
		if (index < tokens.length) fail("syntax");
		return Number.isFinite(value) ? { ok: true, value } : { ok: false, reason: "non-finite" };
	} catch (error) {
		if (error instanceof MathExpressionFailure) return { ok: false, reason: error.reason };
		throw error;
	}
}
