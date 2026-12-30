import { motion } from "framer-motion";
import { Box, Button, Flex, IconButton, Input, InputGroup, InputLeftElement, InputRightElement } from "@chakra-ui/react";
import { Filter, Search, X } from "lucide-react";

interface NotificationFiltersBarProps {
  search: string;
  setSearch: (v: string) => void;
  filter: string;
  setFilter: (v: string) => void;
  filterOptions: Array<{ label: string; value: string }>;
  showUnreadOnly: boolean;
  onToggleUnread: () => void;
}

export function NotificationFiltersBar({
  search,
  setSearch,
  filter,
  setFilter,
  filterOptions,
  showUnreadOnly,
  onToggleUnread,
}: NotificationFiltersBarProps) {
  return (
    <Flex as={motion.div} {...({} as any)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} gap={3} mb={6} align="center" wrap="wrap">
      <Box flex={1} minW={{ base: "100%", md: "220px" }}>
        <InputGroup>
          <InputLeftElement pointerEvents="none">
            <Search size={15} color="#94a3b8" />
          </InputLeftElement>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notifications..."
            bg="white"
            borderColor="#e2e8f0"
            borderRadius="lg"
            boxShadow="sm"
            fontSize="sm"
          />
          {search && (
            <InputRightElement>
              <IconButton aria-label="Clear search" icon={<X size={13} />} size="xs" variant="ghost" color="#94a3b8" onClick={() => setSearch("")} />
            </InputRightElement>
          )}
        </InputGroup>
      </Box>

      <Flex gap={1} bg="white" border="1px solid" borderColor="#e2e8f0" borderRadius="xl" p={1} overflowX="auto" maxW="100%">
        {filterOptions.map((f) => (
          <Button
            key={f.value}
            onClick={() => setFilter(f.value)}
            variant={filter === f.value ? "solid" : "ghost"}
            bg={filter === f.value ? "#CE0037" : "transparent"}
            color={filter === f.value ? "white" : "#64748b"}
            size="xs"
            borderRadius="md"
            fontSize="2xs"
            px={3}
            _hover={filter === f.value ? {} : { bg: "#f8fafc" }}
          >
            {f.label}
          </Button>
        ))}
      </Flex>

      <Button
        onClick={onToggleUnread}
        variant="outline"
        bg={showUnreadOnly ? "red.50" : "white"}
        color={showUnreadOnly ? "#CE0037" : "#64748b"}
        borderColor="#e2e8f0"
        borderRadius="lg"
        leftIcon={<Filter size={13} />}
        size="sm"
        boxShadow="sm"
        fontSize="xs"
      >
        Unread
      </Button>
    </Flex>
  );
}
