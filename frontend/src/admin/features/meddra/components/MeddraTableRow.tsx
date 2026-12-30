import { memo } from "react";
import { Tr, Td, Badge } from "@chakra-ui/react";

export interface MeddraItem {
  lltCode: number;
  lltName: string;
  ptCode: number;
  meddraVersion: string;
}

export const MeddraRow = memo(function MeddraRow({
  item,
  activeVersion,
}: {
  item: MeddraItem;
  activeVersion?: string;
}) {
  return (
    <Tr _hover={{ bg: "red.50" }} transition="background 0.2s">
      <Td py={4} fontWeight="bold" color="#CE0037" fontFamily="monospace">
        {item.lltCode}
      </Td>
      <Td py={4} fontWeight="600" color="gray.700">
        {item.lltName}
      </Td>
      <Td py={4} color="gray.500">
        {item.ptCode}
      </Td>
      <Td py={4}>
        <Badge
          variant="subtle"
          colorScheme={item.meddraVersion === activeVersion ? "red" : "gray"}
          px={2}
          borderRadius="md"
        >
          v{item.meddraVersion}
        </Badge>
      </Td>
    </Tr>
  );
});
