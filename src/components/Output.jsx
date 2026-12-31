import { useState } from "react";
import {
  Badge,
  Box,
  Flex,
  IconButton,
  Kbd,
  Spinner,
  Text,
  Tooltip,
} from "@chakra-ui/react";
import { AlertCircleIcon, CheckIcon, CopyIcon, TerminalIcon, TrashIcon } from "./Icons";

const STATUS_CONFIG = {
  idle: { label: "Idle", bg: "status.idle.bg", color: "status.idle.text" },
  running: { label: "Running", bg: "status.run.bg", color: "status.run.text" },
  success: { label: "Success", bg: "status.ok.bg", color: "status.ok.text" },
  error: { label: "Error", bg: "status.err.bg", color: "status.err.text" },
  timeout: { label: "Timeout", bg: "status.err.bg", color: "status.err.text" },
};

const Output = ({
  status,
  stdout,
  stderr,
  errorMessage,
  exitCode,
  durationMs,
  languageLabel,
  shortcutLabel,
  onClear,
}) => {
  const [copied, setCopied] = useState(false);

  const badge = STATUS_CONFIG[status] ?? STATUS_CONFIG.idle;
  const hasOutput = Boolean(stdout || stderr || errorMessage);

  const handleCopy = async () => {
    const parts = [];
    if (stdout) parts.push(stdout);
    if (stderr) parts.push(stderr);
    if (errorMessage) parts.push(errorMessage);
    const combined = parts.join("\n").trimEnd();
    if (!combined) return;

    try {
      await navigator.clipboard.writeText(combined);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API can fail in restricted contexts
    }
  };

  return (
    <Flex
      direction="column"
      w="100%"
      h="100%"
      minH={{ base: "280px", lg: 0 }}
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
        gap={2}
      >
        <Flex align="center" gap={2} minW={0}>
          <Box color="text.secondary" flexShrink={0}>
            <TerminalIcon size={14} />
          </Box>
          <Text fontSize="xs" fontWeight="600" color="text.primary" letterSpacing="0.01em">
            Output
          </Text>
          <Badge
            bg={badge.bg}
            color={badge.color}
            fontSize="10px"
            fontWeight="600"
            px={2}
            py={0.5}
            borderRadius="full"
            textTransform="none"
            letterSpacing="0.01em"
          >
            {badge.label}
          </Badge>
          {typeof durationMs === "number" && status !== "idle" && status !== "running" && (
            <Text
              fontSize="xs"
              fontFamily="mono"
              color="text.muted"
              fontVariantNumeric="tabular-nums"
              whiteSpace="nowrap"
            >
              {durationMs} ms
            </Text>
          )}
          {typeof exitCode === "number" && status !== "idle" && status !== "running" && (
            <Text
              fontSize="xs"
              fontFamily="mono"
              color={exitCode === 0 ? "text.muted" : "stderr.text"}
              fontVariantNumeric="tabular-nums"
              display={{ base: "none", sm: "inline" }}
              whiteSpace="nowrap"
            >
              exit {exitCode}
            </Text>
          )}
        </Flex>

        <Flex align="center" gap={1} flexShrink={0}>
          <Tooltip label={copied ? "Copied" : "Copy output"} openDelay={300}>
            <IconButton
              aria-label="Copy output"
              icon={copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              size="xs"
              variant="ghost"
              color={copied ? "status.ok.text" : "text.secondary"}
              _hover={{ bg: "hover.surface", color: "text.primary" }}
              isDisabled={!hasOutput}
              onClick={handleCopy}
            />
          </Tooltip>
          <Tooltip label="Clear output" openDelay={300}>
            <IconButton
              aria-label="Clear output"
              icon={<TrashIcon size={14} />}
              size="xs"
              variant="ghost"
              color="text.secondary"
              _hover={{ bg: "hover.surface", color: "text.primary" }}
              isDisabled={status === "idle" && !hasOutput}
              onClick={onClear}
            />
          </Tooltip>
        </Flex>
      </Flex>

      <Box
        flex={1}
        overflowY="auto"
        p={4}
        fontFamily="mono"
        fontSize="13px"
        lineHeight="1.65"
        aria-live="polite"
      >
        {status === "idle" && !hasOutput && (
          <Flex
            h="100%"
            minH="180px"
            direction="column"
            align="center"
            justify="center"
            textAlign="center"
            gap={2}
            px={4}
            fontFamily="body"
          >
            <Flex
              w="40px"
              h="40px"
              align="center"
              justify="center"
              borderRadius="md"
              bg="status.idle.bg"
              color="text.secondary"
              mb={1}
            >
              <TerminalIcon size={18} />
            </Flex>
            <Text fontSize="sm" fontWeight="500" color="text.primary">
              Ready to run {languageLabel}
            </Text>
            <Text fontSize="xs" color="text.secondary" maxW="34ch">
              Click{" "}
              <Text as="span" fontWeight="600" color="text.primary">
                Run
              </Text>{" "}
              or press{" "}
              <Kbd fontSize="10px" px={1.5} py={0.5} borderColor="border.strong" bg="pane.subtle">
                {shortcutLabel}
              </Kbd>{" "}
              to execute your code and inspect stdout and stderr here.
            </Text>
          </Flex>
        )}

        {status === "running" && (
          <Flex align="center" gap={2.5} color="text.secondary" fontFamily="body" fontSize="sm">
            <Spinner size="xs" color="accent.bg" thickness="2px" />
            <Text>Executing {languageLabel} code…</Text>
          </Flex>
        )}

        {status !== "running" && errorMessage && (
          <Box
            p={3.5}
            borderRadius="md"
            borderWidth="1px"
            borderColor="stderr.border"
            bg="stderr.bg"
            fontFamily="body"
          >
            <Flex align="flex-start" gap={2.5}>
              <Box color="stderr.text" mt="2px" flexShrink={0}>
                <AlertCircleIcon size={15} />
              </Box>
              <Box>
                <Text fontSize="xs" fontWeight="600" color="stderr.text" mb={1}>
                  {status === "timeout" ? "Execution timed out" : "Execution failed"}
                </Text>
                <Text fontSize="xs" color="text.primary" lineHeight="1.5">
                  {errorMessage}
                </Text>
              </Box>
            </Flex>
          </Box>
        )}

        {status !== "running" && !errorMessage && stdout && (
          <Box mb={stderr ? 4 : 0}>
            {stderr && (
              <Text
                fontFamily="body"
                fontSize="11px"
                fontWeight="600"
                color="text.muted"
                textTransform="uppercase"
                letterSpacing="0.04em"
                mb={1.5}
              >
                stdout
              </Text>
            )}
            <Box
              as="pre"
              m={0}
              whiteSpace="pre-wrap"
              wordBreak="break-word"
              color="text.primary"
              fontFamily="inherit"
            >
              {stdout}
            </Box>
          </Box>
        )}

        {status !== "running" && !errorMessage && stderr && (
          <Box
            p={3}
            borderRadius="md"
            borderWidth="1px"
            borderColor="stderr.border"
            bg="stderr.bg"
          >
            <Text
              fontFamily="body"
              fontSize="11px"
              fontWeight="600"
              color="stderr.text"
              textTransform="uppercase"
              letterSpacing="0.04em"
              mb={1.5}
            >
              stderr
            </Text>
            <Box
              as="pre"
              m={0}
              whiteSpace="pre-wrap"
              wordBreak="break-word"
              color="stderr.text"
              fontFamily="inherit"
            >
              {stderr}
            </Box>
          </Box>
        )}

        {status === "success" && !stdout && !stderr && !errorMessage && (
          <Text fontFamily="body" fontSize="xs" color="text.muted" fontStyle="italic">
            Process finished with no output.
          </Text>
        )}
      </Box>
    </Flex>
  );
};

export default Output;
