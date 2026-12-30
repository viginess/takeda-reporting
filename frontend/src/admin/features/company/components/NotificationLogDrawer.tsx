import {
  Box,
  Button,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  Heading,
  Text,
  VStack,
} from "@chakra-ui/react";
import { AlertCircle, RefreshCw } from "lucide-react";

interface NotificationLogDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLog: any;
  isResending: boolean;
  onResend: (notificationId: string) => void;
}

export function NotificationLogDrawer({
  isOpen,
  onClose,
  selectedLog,
  isResending,
  onResend,
}: NotificationLogDrawerProps) {
  return (
    <Drawer isOpen={isOpen} placement="right" onClose={onClose} size={{ base: "full", md: "md" }}>
      <DrawerOverlay bg="blackAlpha.300" backdropFilter="blur(5px)" />
      <DrawerContent borderRadius="2xl 0 0 2xl" borderLeft="1px solid" borderColor="gray.100">
        <DrawerCloseButton borderRadius="full" m={2} />
        <DrawerHeader borderBottomWidth="1px" borderColor="gray.50" px={6} py={5}>
          <VStack align="start" spacing={0}>
            <Text fontSize="xs" fontWeight="bold" color="#CE0037" textTransform="uppercase" letterSpacing="widest">
              Transmission Failure
            </Text>
            <Heading size="md" color="#0f172a" mt={1}>
              Technical Diagnostic
            </Heading>
          </VStack>
        </DrawerHeader>

        <DrawerBody p={6} bg="#fdfdfe">
          <VStack align="stretch" spacing={6}>
            <Flex gap={4}>
              <Box flex={1} bg="white" p={4} borderRadius="xl" border="1px solid" borderColor="gray.100" shadow="sm">
                <Text fontSize="2xs" color="gray.400" fontWeight="bold" mb={1}>Report ID</Text>
                <Text fontSize="sm" fontWeight="bold" color="#CE0037" fontFamily="mono">{selectedLog?.referenceId}</Text>
              </Box>
              <Box flex={1} bg="white" p={4} borderRadius="xl" border="1px solid" borderColor="gray.100" shadow="sm">
                <Text fontSize="2xs" color="gray.400" fontWeight="bold" mb={1}>Recipient</Text>
                <Text fontSize="sm" fontWeight="bold" color="#1e293b">{selectedLog?.companyName}</Text>
              </Box>
            </Flex>

            <Box>
              <Text fontSize="xs" fontWeight="bold" color="gray.700" mb={3} display="flex" align="center" gap={2}>
                <Box color="red.500"><AlertCircle size={14} /></Box>
                Detailed Failure Message
              </Text>
              <Box
                bg="#1a1a1a"
                color="#e0e0e0"
                p={5}
                borderRadius="xl"
                fontFamily="mono"
                fontSize="xs"
                lineHeight="tall"
                overflow="auto"
                maxH="500px"
                border="1px solid"
                borderColor="whiteAlpha.200"
                shadow="dark-lg"
              >
                {selectedLog?.lastError?.split("\n").map((line: string, i: number) => {
                  const [label, ...rest] = line.split(": ");
                  const content = rest.join(": ");
                  if (label && content) {
                    return (
                      <Box key={i} mb={2}>
                        <Text as="span" color="red.400" fontWeight="bold">{label}: </Text>
                        <Text as="span">{content}</Text>
                      </Box>
                    );
                  }
                  return <Box key={i} mb={2}>{line}</Box>;
                }) || "No detailed error message was provided."}
              </Box>

              <Button
                mt={4}
                w="full"
                colorScheme="red"
                size="sm"
                borderRadius="xl"
                leftIcon={<RefreshCw size={14} />}
                isLoading={isResending}
                onClick={() => onResend(selectedLog.id)}
              >
                Attempt Resend Now
              </Button>
            </Box>

            <Box bg="blue.50" p={5} borderRadius="xl" border="1px solid" borderColor="blue.100">
              <VStack align="start" spacing={2}>
                <Text fontSize="xs" color="blue.800" fontWeight="bold">Troubleshooting Hint:</Text>
                <Text fontSize="2xs" color="blue.700">
                  This message was captured from the IONOS Postmaster. If it mentions &quot;Recipient Rejected&quot; or &quot;User Unknown,&quot;
                  please verify the manufacturer&apos;s email address in your settings.
                </Text>
              </VStack>
            </Box>
          </VStack>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
