import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Button,
  Divider,
  Flex,
  IconButton,
  Kbd,
  Text,
  Tooltip,
  useColorMode,
} from "@chakra-ui/react";
import { Editor } from "@monaco-editor/react";
import { executeCode, formatExecutionError } from "../api";
import { CODE_SNIPPETS, LANGUAGE_META } from "../constants";
import LanguageSelector from "./LanguageSelector";
import Output from "./Output";
import {
  BrandMarkIcon,
  CheckIcon,
  CopyIcon,
  FileCodeIcon,
  MoonIcon,
  PlayIcon,
  ResetIcon,
  SunIcon,
  TrashIcon,
} from "./Icons";

const MONACO_DARK_THEME = "code-editor-dark";
const MONACO_LIGHT_THEME = "code-editor-light";

const defineWorkbenchThemes = (monaco) => {
  monaco.editor.defineTheme(MONACO_DARK_THEME, {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#0E1319",
      "editor.lineHighlightBackground": "#161D26",
      "editorLineNumber.foreground": "#526071",
      "editorLineNumber.activeForeground": "#B9C4D2",
      "editor.selectionBackground": "#1E3A5F",
      "editorGutter.background": "#0E1319",
      "editorWidget.background": "#11161D",
      "editorWidget.border": "#222B36",
    },
  });

  monaco.editor.defineTheme(MONACO_LIGHT_THEME, {
    base: "vs",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#FFFFFF",
      "editor.lineHighlightBackground": "#F1F5F9",
      "editorLineNumber.foreground": "#94A3B8",
      "editorLineNumber.activeForeground": "#334155",
      "editor.selectionBackground": "#DBEAFE",
      "editorGutter.background": "#FFFFFF",
      "editorWidget.background": "#FFFFFF",
      "editorWidget.border": "#DCE2EA",
    },
  });
};

const isMacPlatform = () =>
  typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || "");

const CodeEditor = () => {
  const { colorMode, toggleColorMode } = useColorMode();
  const editorRef = useRef(null);
  const runCodeRef = useRef(null);
  const abortControllerRef = useRef(null);

  const [language, setLanguage] = useState("javascript");
  const [value, setValue] = useState(CODE_SNIPPETS.javascript);
  const [copiedCode, setCopiedCode] = useState(false);

  const [runStatus, setRunStatus] = useState("idle");
  const [stdout, setStdout] = useState("");
  const [stderr, setStderr] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [exitCode, setExitCode] = useState(null);
  const [durationMs, setDurationMs] = useState(null);

  const shortcutLabel = useMemo(() => (isMacPlatform() ? "⌘+Enter" : "Ctrl+Enter"), []);
  const meta = LANGUAGE_META[language] ?? {
    label: language,
    filename: `main.${language}`,
    monacoLanguage: language,
  };
  const lineCount = useMemo(() => (value ? value.split("\n").length : 1), [value]);
  const isRunning = runStatus === "running";
  const hasCode = value.trim().length > 0;

  const clearOutput = useCallback(() => {
    setRunStatus("idle");
    setStdout("");
    setStderr("");
    setErrorMessage("");
    setExitCode(null);
    setDurationMs(null);
  }, []);

  const runCode = useCallback(async () => {
    const currentSource = editorRef.current?.getValue() ?? value;
    if (!currentSource.trim() || isRunning) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setRunStatus("running");
    setStdout("");
    setStderr("");
    setErrorMessage("");
    setExitCode(null);
    setDurationMs(null);

    const startedAt = performance.now();
    try {
      const data = await executeCode(language, currentSource, undefined, {
        signal: controller.signal,
      });
      const elapsed = Math.max(1, Math.round(performance.now() - startedAt));
      const result = data?.run ?? {};
      const compile = data?.compile ?? {};

      const combinedStderr = [compile.stderr, result.stderr]
        .filter((chunk) => Boolean(chunk && chunk.length > 0))
        .join("\n");
      const rawStdout =
        typeof result.stdout === "string"
          ? result.stdout
          : typeof result.output === "string" && !combinedStderr
            ? result.output
            : "";

      const code = typeof result.code === "number" ? result.code : null;
      const failed = Boolean(combinedStderr) || (code !== null && code !== 0);

      setStdout(rawStdout);
      setStderr(combinedStderr);
      setExitCode(code);
      setDurationMs(elapsed);
      setRunStatus(failed ? "error" : "success");
    } catch (error) {
      const elapsed = Math.max(1, Math.round(performance.now() - startedAt));
      const isTimeout =
        error?.name === "AbortError" ||
        error?.code === "ECONNABORTED" ||
        error?.code === "ERR_CANCELED";

      setDurationMs(elapsed);
      setErrorMessage(formatExecutionError(error));
      setRunStatus(isTimeout ? "timeout" : "error");
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  }, [isRunning, language, value]);

  useEffect(() => {
    runCodeRef.current = runCode;
  }, [runCode]);

  useEffect(() => {
    const handleGlobalKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        runCodeRef.current?.();
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleBeforeMount = (monaco) => {
    defineWorkbenchThemes(monaco);
  };

  const handleMount = (editor, monaco) => {
    editorRef.current = editor;
    editor.addAction({
      id: "code-editor.run-code",
      label: "Run Code",
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
      run: () => {
        runCodeRef.current?.();
      },
    });
    editor.focus();
  };

  const handleLanguageSelect = (nextLanguage) => {
    if (nextLanguage === language) return;
    setLanguage(nextLanguage);
    setValue(CODE_SNIPPETS[nextLanguage] ?? "");
    clearOutput();
    editorRef.current?.focus();
  };

  const handleReset = () => {
    setValue(CODE_SNIPPETS[language] ?? "");
    clearOutput();
    editorRef.current?.focus();
  };

  const handleClearEditor = () => {
    setValue("");
    editorRef.current?.focus();
  };

  const handleCopyCode = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      // Clipboard API can fail in restricted contexts
    }
  };

  return (
    <Flex
      direction="column"
      h={{ base: "auto", lg: "100vh" }}
      minH="100vh"
      bg="canvas.bg"
    >
      <Flex
        as="header"
        h={{ base: "auto", md: "56px" }}
        px={{ base: 3, md: 4 }}
        py={{ base: 2.5, md: 0 }}
        bg="chrome.bg"
        borderBottomWidth="1px"
        borderColor="border.subtle"
        align="center"
        justify="space-between"
        flexWrap="wrap"
        gap={3}
        flexShrink={0}
      >
        <Flex align="center" gap={3} flexWrap="wrap">
          <Flex align="center" gap={2.5} mr={1}>
            <Flex
              w="28px"
              h="28px"
              align="center"
              justify="center"
              borderRadius="md"
              bg="accent.subtle"
              color="accent.text"
              flexShrink={0}
            >
              <BrandMarkIcon size={15} />
            </Flex>
            <Text
              as="h1"
              fontSize="sm"
              fontWeight="600"
              letterSpacing="-0.01em"
              color="text.primary"
              whiteSpace="nowrap"
            >
              Code Editor
            </Text>
          </Flex>

          <Divider orientation="vertical" h="20px" borderColor="border.subtle" display={{ base: "none", sm: "block" }} />

          <LanguageSelector
            language={language}
            onSelect={handleLanguageSelect}
            isDisabled={isRunning}
          />
        </Flex>

        <Flex align="center" gap={1.5} flexWrap="wrap">
          <Tooltip label="Reset to starter snippet" openDelay={300}>
            <Button
              size="sm"
              h="32px"
              variant="ghost"
              color="text.secondary"
              _hover={{ bg: "hover.surface", color: "text.primary" }}
              leftIcon={<ResetIcon size={14} />}
              onClick={handleReset}
              isDisabled={isRunning}
            >
              Reset
            </Button>
          </Tooltip>

          <Tooltip label={copiedCode ? "Code copied" : "Copy source code"} openDelay={300}>
            <Button
              size="sm"
              h="32px"
              variant="ghost"
              color={copiedCode ? "status.ok.text" : "text.secondary"}
              _hover={{ bg: "hover.surface", color: "text.primary" }}
              leftIcon={copiedCode ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              onClick={handleCopyCode}
              isDisabled={!value}
            >
              {copiedCode ? "Copied" : "Copy"}
            </Button>
          </Tooltip>

          <Tooltip label="Clear editor" openDelay={300}>
            <Button
              size="sm"
              h="32px"
              variant="ghost"
              color="text.secondary"
              _hover={{ bg: "hover.surface", color: "text.primary" }}
              leftIcon={<TrashIcon size={14} />}
              onClick={handleClearEditor}
              isDisabled={isRunning || !value}
            >
              Clear
            </Button>
          </Tooltip>

          <Divider orientation="vertical" h="20px" mx={1} borderColor="border.subtle" display={{ base: "none", sm: "block" }} />

          <Tooltip
            label={colorMode === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            openDelay={300}
          >
            <IconButton
              aria-label={colorMode === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              icon={colorMode === "dark" ? <SunIcon size={15} /> : <MoonIcon size={15} />}
              size="sm"
              h="32px"
              w="32px"
              variant="ghost"
              color="text.secondary"
              _hover={{ bg: "hover.surface", color: "text.primary" }}
              onClick={toggleColorMode}
            />
          </Tooltip>

          <Button
            size="sm"
            h="32px"
            px={3.5}
            bg="run.bg"
            color="white"
            fontWeight="600"
            _hover={{ bg: "run.hover" }}
            _active={{ bg: "run.active" }}
            _disabled={{ opacity: 0.55, cursor: "not-allowed" }}
            leftIcon={<PlayIcon size={12} />}
            isLoading={isRunning}
            loadingText="Running"
            isDisabled={!hasCode}
            onClick={runCode}
            aria-label={`Run code (${shortcutLabel})`}
          >
            <Flex align="center" gap={2}>
              <Text as="span" fontSize="sm">
                Run
              </Text>
              <Kbd
                display={{ base: "none", md: "inline-flex" }}
                fontSize="10px"
                fontWeight="500"
                px={1.5}
                py={0.5}
                bg="whiteAlpha.200"
                color="whiteAlpha.900"
                borderColor="whiteAlpha.300"
              >
                {shortcutLabel}
              </Kbd>
            </Flex>
          </Button>
        </Flex>
      </Flex>

      <Flex
        as="main"
        flex={1}
        minH={0}
        p={3}
        gap={3}
        direction={{ base: "column", lg: "row" }}
      >
        <Flex
          direction="column"
          w={{ base: "100%", lg: "58%" }}
          h={{ base: "420px", lg: "100%" }}
          minH={{ base: "360px", lg: 0 }}
          bg="pane.bg"
          borderWidth="1px"
          borderColor="border.subtle"
          borderRadius="md"
          overflow="hidden"
        >
          <Flex
            h="40px"
            px={3}
            align="center"
            justify="space-between"
            bg="pane.subtle"
            borderBottomWidth="1px"
            borderColor="border.subtle"
            flexShrink={0}
          >
            <Flex align="center" gap={2} minW={0}>
              <Box color="text.secondary" flexShrink={0}>
                <FileCodeIcon size={14} />
              </Box>
              <Text
                fontSize="xs"
                fontFamily="mono"
                fontWeight="500"
                color="text.primary"
                isTruncated
              >
                {meta.filename}
              </Text>
            </Flex>
            <Flex
              align="center"
              gap={3}
              fontSize="11px"
              fontFamily="mono"
              color="text.muted"
              fontVariantNumeric="tabular-nums"
              flexShrink={0}
            >
              <Text as="span">{lineCount} {lineCount === 1 ? "line" : "lines"}</Text>
              <Text as="span" display={{ base: "none", sm: "inline" }}>UTF-8</Text>
            </Flex>
          </Flex>

          <Box flex={1} minH={0}>
            <Editor
              height="100%"
              language={meta.monacoLanguage}
              theme={colorMode === "dark" ? MONACO_DARK_THEME : MONACO_LIGHT_THEME}
              beforeMount={handleBeforeMount}
              onMount={handleMount}
              value={value}
              onChange={(nextValue) => setValue(nextValue ?? "")}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineHeight: 22,
                fontFamily:
                  '"JetBrains Mono", "Cascadia Code", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                padding: { top: 14, bottom: 14 },
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 2,
                smoothScrolling: true,
                renderLineHighlight: "line",
                cursorBlinking: "smooth",
              }}
            />
          </Box>
        </Flex>

        <Box w={{ base: "100%", lg: "42%" }} h={{ base: "320px", lg: "100%" }} minH={0}>
          <Output
            status={runStatus}
            stdout={stdout}
            stderr={stderr}
            errorMessage={errorMessage}
            exitCode={exitCode}
            durationMs={durationMs}
            languageLabel={meta.label}
            shortcutLabel={shortcutLabel}
            onClear={clearOutput}
          />
        </Box>
      </Flex>
    </Flex>
  );
};

export default CodeEditor;
