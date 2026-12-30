import type { ChangeEvent } from "react";
import { Alert, AlertDescription, AlertIcon, AlertTitle, Box, FormControl, FormLabel, HStack, Icon, Input, Text, VStack } from "@chakra-ui/react";
import { FiCheckCircle, FiFile, FiInfo, FiUploadCloud, FiXCircle } from "react-icons/fi";

interface MeddraDropzoneFormProps {
  file: File | null;
  version: string;
  setVersion: (v: string) => void;
  isUploading: boolean;
  isDuplicateVersion: boolean;
  onFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

export function MeddraDropzoneForm({
  file,
  version,
  setVersion,
  isUploading,
  isDuplicateVersion,
  onFileChange,
}: MeddraDropzoneFormProps) {
  return (
    <VStack spacing={8} align="stretch">
      <Box
        className="dropzone"
        p={10}
        textAlign="center"
        position="relative"
        bg={file ? "primary.50" : "gray.50"}
        border="2px dashed"
        borderColor={file ? "primary.300" : "gray.200"}
        borderRadius="xl"
        transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
        _hover={!isUploading ? { borderColor: "primary.400", bg: "gray.100" } : {}}
      >
        <input
          type="file"
          accept=".zip"
          onChange={onFileChange}
          aria-label="Upload MedDRA ZIP file"
          className="file-input"
          disabled={isUploading}
        />
        <VStack spacing={4}>
          <Box p={4} bg="white" borderRadius="full" shadow="sm" color={file ? "primary.500" : "gray.400"}>
            <Icon as={file ? FiFile : FiUploadCloud} boxSize={8} />
          </Box>
          <VStack spacing={1}>
            <Text fontWeight="bold" color="gray.700" fontSize="lg">
              {file ? file.name : "Click or drag ZIP file here"}
            </Text>
            <Text fontSize="sm" color="gray.500">
              {file ? `(${(file.size / (1024 * 1024)).toFixed(2)} MB)` : "Standard MedDRA release ZIP format"}
            </Text>
          </VStack>
        </VStack>
      </Box>

      {file && (
        <Box p={5} borderRadius="xl" bg="white" border="1px" borderColor="gray.100" shadow="sm" animation="fadeIn 0.3s ease-out">
          <FormControl>
            <FormLabel fontSize="sm" fontWeight="bold" color="gray.600" mb={3}>
              Confirm Dictionary Version
            </FormLabel>
            <HStack spacing={4}>
              <Input
                placeholder="e.g. 29.0"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                size="lg"
                maxW="150px"
                borderRadius="lg"
                focusBorderColor="primary.500"
                fontWeight="bold"
                color="primary.600"
              />
              <Box>
                {isDuplicateVersion ? (
                  <HStack spacing={1} color="red.500">
                    <Icon as={FiXCircle} />
                    <Text fontSize="xs" fontWeight="bold">Duplicate Version</Text>
                  </HStack>
                ) : version ? (
                  <HStack spacing={1} color="green.500">
                    <Icon as={FiCheckCircle} />
                    <Text fontSize="xs" fontWeight="bold">Version Detected</Text>
                  </HStack>
                ) : (
                  <HStack spacing={1} color="orange.500">
                    <Icon as={FiInfo} />
                    <Text fontSize="xs">Please enter version manually</Text>
                  </HStack>
                )}
              </Box>
            </HStack>
            <Text fontSize="xs" color={isDuplicateVersion ? "red.400" : "gray.400"} mt={2} fontWeight={isDuplicateVersion ? "bold" : "normal"}>
              {isDuplicateVersion
                ? `MedDRA v${version} has already been imported. Please use a different version.`
                : "We detected this from the filename. If incorrect, please adjust it."}
            </Text>
          </FormControl>
        </Box>
      )}

      {!file && (
        <Alert status="info" variant="subtle" bg="blue.50" color="blue.700" borderRadius="lg" border="1px" borderColor="blue.100">
          <AlertIcon color="blue.400" />
          <Box>
            <AlertTitle fontSize="sm">Importing MedDRA</AlertTitle>
            <AlertDescription fontSize="xs">
              The ZIP must contain standard ASCII files (.asc) using the <b>$|</b> delimiter.
            </AlertDescription>
          </Box>
        </Alert>
      )}
    </VStack>
  );
}
