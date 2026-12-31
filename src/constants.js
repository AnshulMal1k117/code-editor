export const LANGUAGE_VERSIONS = {
  javascript: "18.15.0",
  typescript: "5.0.3",
  python: "3.10.0",
  java: "15.0.2",
  csharp: "6.12.0",
  php: "8.2.3",
};

export const LANGUAGE_META = {
  javascript: { label: "JavaScript", filename: "main.js", monacoLanguage: "javascript" },
  typescript: { label: "TypeScript", filename: "main.ts", monacoLanguage: "typescript" },
  python: { label: "Python", filename: "main.py", monacoLanguage: "python" },
  java: { label: "Java", filename: "Main.java", monacoLanguage: "java" },
  csharp: { label: "C#", filename: "Program.cs", monacoLanguage: "csharp" },
  php: { label: "PHP", filename: "index.php", monacoLanguage: "php" },
};

export const CODE_SNIPPETS = {
  javascript: `function add(a, b) {\n  return a + b;\n}\n\nconsole.log("Sum:", add(2, 3));\n`,
  typescript: `type Point = {\n  x: number;\n  y: number;\n};\n\nfunction formatPoint(point: Point): string {\n  return \`(\${point.x}, \${point.y})\`;\n}\n\nconsole.log(formatPoint({ x: 3, y: 4 }));\n`,
  python: `def add(a, b):\n    return a + b\n\nprint("Sum:", add(2, 3))\n`,
  java: `public class Main {\n    public static void main(String[] args) {\n        int sum = 2 + 3;\n        System.out.println("Sum: " + sum);\n    }\n}\n`,
  csharp: `using System;\n\nclass Program\n{\n    static void Main()\n    {\n        int sum = 2 + 3;\n        Console.WriteLine($"Sum: {sum}");\n    }\n}\n`,
  php: `<?php\n\n$sum = 2 + 3;\necho "Sum: " . $sum . PHP_EOL;\n`,
};
