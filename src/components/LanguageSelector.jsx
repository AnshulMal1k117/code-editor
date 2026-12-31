import {
  Badge,
  Button,
  Flex,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Text,
} from "@chakra-ui/react";
import { LANGUAGE_META, LANGUAGE_VERSIONS } from "../constants";
import { CheckIcon, ChevronDownIcon } from "./Icons";

const languages = Object.entries(LANGUAGE_VERSIONS);

const LanguageSelector = ({ language, onSelect, isDisabled = false }) => {
  const activeMeta = LANGUAGE_META[language] ?? { label: language };
  const activeVersion = LANGUAGE_VERSIONS[language] ?? "";

  return (
    <Menu isLazy placement="bottom-start">
      <MenuButton
        as={Button}
        size="sm"
        h="32px"
        px={3}
        variant="outline"
        isDisabled={isDisabled}
        bg="chrome.bg"
        borderColor="border.subtle"
        color="text.primary"
        fontWeight="500"
        _hover={{ bg: "hover.surface", borderColor: "border.strong" }}
        _active={{ bg: "hover.surface" }}
        rightIcon={<ChevronDownIcon size={14} />}
        aria-label={`Select language (current: ${activeMeta.label} ${activeVersion})`}
      >
        <Flex align="center" gap={2}>
          <Text as="span" fontSize="sm">
            {activeMeta.label}
          </Text>
          {activeVersion && (
            <Badge
              fontFamily="mono"
              fontSize="10px"
              fontWeight="500"
              px={1.5}
              py={0.5}
              borderRadius="sm"
              textTransform="none"
              bg="status.idle.bg"
              color="text.secondary"
              fontVariantNumeric="tabular-nums"
            >
              v{activeVersion}
            </Badge>
          )}
        </Flex>
      </MenuButton>
      <MenuList
        minW="220px"
        py={1.5}
        bg="chrome.bg"
        borderColor="border.subtle"
        boxShadow="lg"
        zIndex={30}
      >
        {languages.map(([lang, version]) => {
          const meta = LANGUAGE_META[lang] ?? { label: lang, filename: lang };
          const isActive = lang === language;

          return (
            <MenuItem
              key={lang}
              py={2}
              px={3}
              bg={isActive ? "accent.subtle" : "transparent"}
              color={isActive ? "accent.text" : "text.primary"}
              _hover={{ bg: isActive ? "accent.subtle" : "hover.surface" }}
              _focus={{ bg: isActive ? "accent.subtle" : "hover.surface" }}
              onClick={() => onSelect(lang)}
            >
              <Flex w="100%" align="center" justify="space-between" gap={3}>
                <Flex direction="column" lineHeight="1.25">
                  <Text fontSize="sm" fontWeight={isActive ? "600" : "500"}>
                    {meta.label}
                  </Text>
                  <Text fontSize="xs" fontFamily="mono" color="text.muted">
                    {meta.filename}
                  </Text>
                </Flex>
                <Flex align="center" gap={2}>
                  <Text
                    fontSize="xs"
                    fontFamily="mono"
                    color="text.secondary"
                    fontVariantNumeric="tabular-nums"
                  >
                    {version}
                  </Text>
                  <Flex w="14px" justify="center">
                    {isActive && <CheckIcon size={13} />}
                  </Flex>
                </Flex>
              </Flex>
            </MenuItem>
          );
        })}
      </MenuList>
    </Menu>
  );
};

export default LanguageSelector;
