import React, { useState, useEffect } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  VStack,
  Text,
  useToast,
} from '@chakra-ui/react';
import { FiUploadCloud } from 'react-icons/fi';
import { trpc } from '../../../../utils/config/trpc';
import { MeddraImportStatusView } from './MeddraImportStatusView';
import { MeddraDropzoneForm } from './MeddraDropzoneForm';

interface ImportMeddraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  history?: any[];
}

export const ImportMeddraModal: React.FC<ImportMeddraModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  history
}) => {
  const [version, setVersion] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [jobId, setJobId] = useState<number | null>(null);
  
  const toast = useToast();
  const utils = trpc.useContext();

  const importMutation = trpc.reference.importMeddraFromZip.useMutation({
    onSuccess: (data) => {
      setJobId(data.id);
      setIsUploading(true);
    },
    onError: (err) => {
      toast({
        title: 'Upload Failed',
        description: err.message,
      });
    },
  });

  const { data: existingVersions } = trpc.reference.getMeddraVersions.useQuery();

  // Robust check: Compare versions while ignoring 'v' prefix and case
  const cleanV = (v: string) => v.toLowerCase().replace(/^v/, '').trim();
  
  const isDuplicateVersion = !!version && (
    existingVersions?.some(v => cleanV(v) === cleanV(version)) ||
    history?.some(h => h.status === 'COMPLETED' && cleanV(h.version) === cleanV(version))
  );

  const jobStatusQuery = trpc.reference.getMeddraImportStatus.useQuery(
    { id: jobId as number },
    { 
      enabled: !!jobId,
      refetchInterval: (query) => 
        query.state.data?.status === 'PROCESSING' || query.state.data?.status === 'PENDING' ? 2000 : false,
    }
  );
  const jobStatus = jobStatusQuery.data;

  useEffect(() => {
    if (jobStatus?.status === 'COMPLETED') {
      setIsUploading(false);
      toast({
        title: 'Import Successful',
        description: `MedDRA v${version} has been imported successfully.`,
        status: 'success',
        duration: 5000,
      });
      onSuccess();
      utils.reference.getMeddraVersions.invalidate();
      utils.reference.getImportHistory.invalidate();
    } else if (jobStatus?.status === 'FAILED') {
      setIsUploading(false);
    }
  }, [jobStatus?.status]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      
      // Auto-detect version from filename (e.g., meddra_v29.0.zip -> 29.0)
      const match = selectedFile.name.match(/v?(\d+\.\d+)/i) || selectedFile.name.match(/v?(\d+)/i);
      if (match) {
        setVersion(match[1]);
      } else {
        setVersion('');
      }
    }
  };

  const handleImport = async () => {
    if (!file || isDuplicateVersion) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      importMutation.mutate({
        version: version || undefined, // Let backend detect if empty
        zipBase64: base64,
        fileName: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  const reset = () => {
    setVersion('');
    setFile(null);
    setJobId(null);
    setIsUploading(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={isUploading ? () => {} : reset} size="lg" isCentered>
      <ModalOverlay backdropFilter="blur(8px)" bg="blackAlpha.600" />
      <ModalContent 
        borderRadius="2xl" 
        shadow="2xl" 
        overflow="hidden"
        border="1px"
        borderColor="gray.100"
        mx={{ base: 4, md: 0 }}
      >
        <ModalHeader bg="gray.50" py={6} px={8} borderBottom="1px" borderColor="gray.100">
          <VStack align="start" spacing={1}>
            <Text fontSize="xl" fontWeight="bold" color="gray.800">Import MedDRA Dictionary</Text>
            <Text fontSize="sm" fontWeight="normal" color="gray.500">Update terminology from regulatory ZIP files</Text>
          </VStack>
        </ModalHeader>
        <ModalCloseButton top={6} right={6} isDisabled={isUploading} />
        
        <ModalBody p={8}>
          {!jobId ? (
            <MeddraDropzoneForm
              file={file}
              version={version}
              setVersion={setVersion}
              isUploading={isUploading}
              isDuplicateVersion={!!isDuplicateVersion}
              onFileChange={handleFileChange}
            />
          ) : (
            <MeddraImportStatusView version={version} jobStatus={jobStatus} />
          )}
        </ModalBody>

        <ModalFooter bg="gray.50" p={6} borderTop="1px" borderColor="gray.100" gap={3}>
          {!jobId ? (
            <>
              <Button variant="ghost" onClick={reset} colorScheme="gray" borderRadius="lg" px={8}>
                Cancel
              </Button>
              <Button
                colorScheme="primary"
                leftIcon={<FiUploadCloud />}
                onClick={handleImport}
                isDisabled={!file || !version || isDuplicateVersion}
                isLoading={importMutation.isPending}
                borderRadius="lg"
                px={10}
                shadow="md"
                _hover={{ shadow: "lg", transform: "translateY(-1px)" }}
              >
                Launch Import
              </Button>
            </>
          ) : (
            <Button 
              w="full" 
              onClick={reset} 
              size="lg"
              borderRadius="xl"
              isDisabled={jobStatus?.status === 'PROCESSING'}
              colorScheme={jobStatus?.status === 'COMPLETED' ? "green" : "gray"}
              shadow="sm"
            >
              {jobStatus?.status === 'PROCESSING' ? 'Import in Progress...' : 'Finish & Close'}
            </Button>
          )}
        </ModalFooter>
      </ModalContent>
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .spin-animation { animation: spin 2s linear infinite; }
        .file-input {
          opacity: 0;
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          cursor: pointer;
          z-index: 10;
        }
      `}</style>
    </Modal>
  );
};
