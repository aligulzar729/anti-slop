import { RuleTester } from "eslint";
import tsParser from "@typescript-eslint/parser";

import type { Rule } from "./compat.ts";

type TestCase = {
	readonly name?: string;
	readonly code: string;
	readonly options?: readonly unknown[];
	readonly errors?: number | readonly { readonly messageId: string }[];
};

type TestCases = {
	readonly valid: readonly (string | TestCase)[];
	readonly invalid: readonly TestCase[];
};

type EslintRule = Parameters<RuleTester["run"]>[1];
type EslintTestCases = Parameters<RuleTester["run"]>[2];

const tester = new RuleTester({
	languageOptions: {
		parser: tsParser,
		parserOptions: { ecmaVersion: "latest", sourceType: "module" },
	},
});

/** Run one anti-slop rule against ESLint's RuleTester with the TypeScript parser. */
export function run(name: string, rule: Rule, cases: TestCases): void {
	// SAFETY: `eslint` and `@typescript-eslint/utils` publish separate types for the same runtime
	// rule object, and neither is assignable to the other. RuleTester validates the real shape of
	// both arguments on every case, so a mismatch fails here rather than reaching a consumer.
	tester.run(name, rule as unknown as EslintRule, cases as unknown as EslintTestCases);
}
