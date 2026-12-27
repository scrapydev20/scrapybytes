import { CodeBlock } from "./code-block";
import { CodePairShell } from "./code-pair-shell";
import type { CodePair as CodePairType } from "@/types/content";

export async function CodePair({ pair }: { pair: CodePairType }) {
  return (
    <CodePairShell
      rustNode={<CodeBlock code={pair.rust.code} lang="rust" label={pair.rust.label} />}
      cNode={<CodeBlock code={pair.c.code} lang="c" label={pair.c.label} />}
    />
  );
}
