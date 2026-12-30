import { memo } from "react";
import { motion } from "framer-motion";
import { Box, SimpleGrid, Text, VStack, Flex, Badge, Checkbox } from "@chakra-ui/react";
import type { Report } from "../../types";
import { reporterTypeCfg } from "../../types";
import { StatusBadge, SeverityDot, ValidationBadge } from "../shared/ComparisonBadges";

interface ReportRowProps {
  report: Report;
  index: number;
  isSelected: boolean;
  isChecked: boolean;
  compact: boolean;
  onRowClick: (r: Report) => void;
  onToggleSelect: (id: string, e: React.MouseEvent | React.ChangeEvent) => void;
}

export const ReportDesktopRow = memo(function ReportDesktopRow({
  report: r,
  index: i,
  isSelected,
  isChecked,
  compact,
  onRowClick,
  onToggleSelect,
}: ReportRowProps) {
  const rowId = r.originalId || r.id;
  return (
    <SimpleGrid
      as={motion.div as any}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.04 } as any}
      onClick={() => onRowClick(r)}
      columns={compact ? 1 : 7}
      templateColumns={compact ? "1fr" : "44px 100px 1fr 110px 100px 100px 90px"}
      gap={0}
      p="14px 18px"
      cursor="pointer"
      borderBottom="1px solid"
      borderColor="#f8fafc"
      alignItems="center"
      bg={isSelected || isChecked ? "red.50" : "transparent"}
      borderLeft="3px solid"
      borderLeftColor={isSelected ? "#CE0037" : "transparent"}
      _hover={{ bg: isSelected || isChecked ? "red.50" : "#f8fafc" }}
    >
      {!compact && (
        <Box pl={1} onClick={(e: React.MouseEvent) => e.stopPropagation()}>
          <Checkbox colorScheme="red" isChecked={isChecked} onChange={(e) => onToggleSelect(rowId, e)} />
        </Box>
      )}
      {compact ? (
        <VStack align="flex-start" spacing={1.5}>
          <Flex justify="space-between" w="full">
            <Text fontFamily="monospace" fontSize="xs" fontWeight="bold" color="#CE0037">{r.id}</Text>
            <StatusBadge status={r.status} />
          </Flex>
          <Text fontSize="sm" fontWeight="semibold" color="#0f172a" noOfLines={1}>{r.drug}</Text>
          <Text fontSize="xs" color="#64748b" noOfLines={1}>{r.reporter} · {r.submitted}</Text>
        </VStack>
      ) : (
        <>
          <Box display="flex" alignItems="center">
            <Text m={0} fontFamily="monospace" fontSize="xs" fontWeight="bold" color="#CE0037">{r.id}</Text>
          </Box>
          <Box display="flex" flexDirection="column" justifyContent="center" px={1}>
            <Text m={0} fontSize="sm" fontWeight="semibold" color="#0f172a" noOfLines={1}>{r.drug}</Text>
            <Text m={0} mt="2px" fontSize="xs" color="#94a3b8" noOfLines={1}>{r.reporter} · {r.submitted}</Text>
          </Box>
          <Box display="flex" alignItems="center" justifyContent="center"><StatusBadge status={r.status} /></Box>
          <Box display="flex" alignItems="center" justifyContent="center"><SeverityDot severity={r.severity} /></Box>
          <Box display="flex" alignItems="center" justifyContent="center"><ValidationBadge isValid={r.isValid} errors={r.validationErrors} /></Box>
          <Box display="flex" alignItems="center" justifyContent="center">
            <Badge
              bg={reporterTypeCfg[r.reporterType].bg}
              color={reporterTypeCfg[r.reporterType].color}
              borderRadius="md" px={2} py={0.5} fontSize="2xs" fontWeight="bold" textTransform="none"
            >
              {r.reporterType}
            </Badge>
          </Box>
        </>
      )}
    </SimpleGrid>
  );
});

export const ReportMobileCard = memo(function ReportMobileCard({
  report: r,
  index: i,
  isChecked,
  onRowClick,
  onToggleSelect,
}: Omit<ReportRowProps, "isSelected" | "compact">) {
  const rowId = r.originalId || r.id;
  return (
    <Box
      as={motion.div as any}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.05 } as any}
      bg={isChecked ? "red.50" : "white"}
      borderRadius="2xl"
      border="2px solid"
      borderColor={isChecked ? "#CE0037" : "#f1f5f9"}
      p={5}
      shadow="sm"
      onClick={() => onRowClick(r)}
      position="relative"
      cursor="pointer"
      _hover={{ borderColor: "#CE0037", shadow: "md" }}
    >
      <Box position="absolute" top={4} left={4} zIndex={5} onClick={(e: React.MouseEvent) => e.stopPropagation()}>
        <Checkbox colorScheme="red" size="lg" variant="circular" isChecked={isChecked} onChange={(e) => onToggleSelect(rowId, e)} />
      </Box>
      <VStack align="stretch" spacing={4} pl={10}>
        <Flex justify="space-between" align="baseline">
          <Text fontFamily="monospace" fontSize="xs" fontWeight="900" color="#CE0037">{r.id}</Text>
          <StatusBadge status={r.status} />
        </Flex>
        <Box>
          <Text fontSize="lg" fontWeight="800" color="#0f172a" mb={1} lineHeight="short">{r.drug || "No Drug Name"}</Text>
          <Text fontSize="sm" color="#64748b" fontWeight="medium">
            {r.reporter} · <Text as="span" color="#94a3b8" fontSize="xs">{r.submitted}</Text>
          </Text>
        </Box>
        <Flex justify="space-between" align="center" pt={3} borderTop="1px solid" borderColor="#f1f5f9">
          <Flex align="center" gap={4}>
            <SeverityDot severity={r.severity} />
            <ValidationBadge isValid={r.isValid} errors={r.validationErrors} />
          </Flex>
          <Badge bg={reporterTypeCfg[r.reporterType].bg} color={reporterTypeCfg[r.reporterType].color} borderRadius="full" px={3} py={0.5} fontSize="2xs" fontWeight="bold">
            {r.reporterType}
          </Badge>
        </Flex>
      </VStack>
    </Box>
  );
});
