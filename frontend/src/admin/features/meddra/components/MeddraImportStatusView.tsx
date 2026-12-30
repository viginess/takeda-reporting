import { Badge, Box, Code, Progress, Text, VStack } from "@chakra-ui/react";
import { FiCheckCircle, FiLoader, FiXCircle } from "react-icons/fi";

interface MeddraImportStatusViewProps {
  version: string;
  jobStatus: { status?: string; errorLog?: string | null } | undefined;
}

export function MeddraImportStatusView({ version, jobStatus }: MeddraImportStatusViewProps) {
  return (
    <VStack spacing={8} py={4} align="stretch" animation="fadeIn 0.5s ease-out">
      <Box textAlign="center" w="full">
        {jobStatus?.status === "PROCESSING" && (
          <VStack spacing={6}>
            <Box position="relative" display="inline-block">
              <FiLoader size={60} className="spin-animation" color="#CE0037" />
            </Box>
            <VStack spacing={2}>
              <Text fontWeight="extrabold" fontSize="xl" color="gray.800">Importing MedDRA v{version}</Text>
              <Text fontSize="sm" color="gray.500">Extracting, parsing and validating dictionary terms...</Text>
            </VStack>
            <Box w="full" px={4}>
              <Progress size="sm" isIndeterminate w="full" colorScheme="primary" borderRadius="full" shadow="inner" />
            </Box>
          </VStack>
        )}

        {jobStatus?.status === "COMPLETED" && (
          <VStack spacing={6} py={4}>
            <Box p={4} bg="green.50" borderRadius="full">
              <FiCheckCircle size={60} color="#48BB78" />
            </Box>
            <VStack spacing={2}>
              <Text fontWeight="extrabold" fontSize="2xl" color="gray.800">Success!</Text>
              <Text color="gray.600">MedDRA <b>v{version}</b> has been successfully imported and is ready to use.</Text>
            </VStack>
            <Badge colorScheme="green" size="lg" px={4} py={1} borderRadius="full" fontSize="md">
              Version {version} Active
            </Badge>
          </VStack>
        )}

        {jobStatus?.status === "FAILED" && (
          <VStack spacing={6} py={4}>
            <Box p={4} bg="red.50" borderRadius="full">
              <FiXCircle size={60} color="#F56565" />
            </Box>
            <VStack spacing={2}>
              <Text fontWeight="extrabold" fontSize="2xl" color="gray.800">Import Failed</Text>
              <Text color="gray.600" fontSize="sm">An error occurred during the import process.</Text>
            </VStack>
            <Code
              p={5}
              borderRadius="xl"
              bg="gray.50"
              color="red.600"
              fontSize="xs"
              w="full"
              textAlign="left"
              border="1px"
              borderColor="red.100"
              maxH="150px"
              overflowY="auto"
            >
              <b>LOGS:</b><br />
              {jobStatus.errorLog || "Reason unknown. Check server logs for details."}
            </Code>
          </VStack>
        )}
      </Box>
    </VStack>
  );
}
