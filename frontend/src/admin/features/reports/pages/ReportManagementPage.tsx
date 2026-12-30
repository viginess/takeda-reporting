import { useReducer, useEffect, useCallback, useMemo } from "react";
import { AnimatePresence } from "framer-motion";
import { AlertCircle } from "lucide-react";
import {
  Flex, Text, Center, VStack, useDisclosure, useBreakpointValue
} from "@chakra-ui/react";
import { trpc } from "../../../../utils/config/trpc";

import type { Report, MedDRATerm } from "../types";
import { useReportActions } from "../hooks/useReportActions";
import { ReportTable } from "../components/active-list/ReportTable";
import { ArchiveTable } from "../components/archive/ArchiveTable";
import { DetailPanel } from "../components/DetailPanel";
import { MedDRAModal } from "../components/coding/MedDRAModal";
import { WhodrugModal } from "../components/coding/WhodrugModal";
import { BulkToolbar } from "../components/active-list/BulkToolbar";
import { ArchiveDetailsModal } from "../components/archive/ArchiveDetailsModal";
import { ReportFilterHeader } from "../components/active-list/ReportFilterHeader";
import { ImageZoomModal } from "../components/shared/ImageZoomModal";
import { ReportManagementProvider, initialReportPageState, reportPageReducer, type ReportPageState } from "../context/ReportManagementContext";

export default function ReportManagementPage() {
  const [state, dispatch] = useReducer(reportPageReducer, initialReportPageState);
  const isMobile = useBreakpointValue({ base: true, lg: false });
  const showTable = !isMobile || (isMobile && !state.selectedReport);

  const setField = useCallback(
    <K extends keyof ReportPageState>(field: K) => (value: ReportPageState[K]) =>
      dispatch({ type: "SET", field, value }),
    []
  );

  const { isOpen: isCodingOpen, onOpen: onCodingOpen, onClose: onCodingClose } = useDisclosure();
  const { isOpen: isWhodrugOpen, onOpen: onWhodrugOpen, onClose: onWhodrugClose } = useDisclosure();
  const { isOpen: isZoomOpen, onClose: onZoomClose } = useDisclosure();

  const { data: meddraResults, isLoading: searchingMeddra } = trpc.reference.searchMeddra.useQuery(
    { query: state.meddraQuery, limit: 20 },
    { enabled: state.meddraQuery.length >= 2 }
  );

  const { data: whodrugResults, isLoading: searchingWhodrug } = trpc.whodrug.searchDrugs.useQuery(
    { query: state.whodrugQuery, limit: 20 },
    { enabled: state.whodrugQuery.length >= 2 }
  );

  const { data: generatedReports = [], isLoading, isError } = trpc.admin.getAllReports.useQuery();
  const reportsData = generatedReports as unknown as Report[];

  const {
    downloadingXml, downloadingPdf, downloadingBulk, saved, updateMutation, regenerateMutation,
    handleDownloadPdf, handleDownloadXml, handleBulkDownload, executeUpdate, handleRegenerate
  } = useReportActions();

  const { data: fetchedArchivedDetails, isLoading: loadingArchiveDetails } = trpc.admin.getArchivedReportDetails.useQuery(
    { storagePath: state.archivedDetails?.storagePath || "" },
    { enabled: !!state.archivedDetails?.storagePath }
  );

  useEffect(() => {
    const t = setTimeout(() => dispatch({ type: "SET", field: "isMounting", value: false }), 400);
    return () => clearTimeout(t);
  }, []);

  const filtered = useMemo(
    () =>
      reportsData.filter((r) => {
        const matchSearch =
          (r.originalId || r.id).toLowerCase().includes(state.search.toLowerCase()) ||
          r.drug.toLowerCase().includes(state.search.toLowerCase()) ||
          r.reporter.toLowerCase().includes(state.search.toLowerCase());
        const matchStatus =
          state.filterStatus === "All" ||
          (state.filterStatus === "Urgent" ? r.severity === "Critical" : r.status === state.filterStatus);
        const matchType = state.filterType === "All" || r.reporterType === state.filterType;
        return matchSearch && matchStatus && matchType;
      }),
    [reportsData, state.search, state.filterStatus, state.filterType]
  );

  const openReport = useCallback((r: Report) => {
    dispatch({
      type: "MERGE",
      payload: {
        selectedReport: r,
        editData: { status: r.status, severity: r.severity, adminNotes: r.adminNotes || "" },
        fullDetailsEdit: r.fullDetails || {},
        mode: "view",
        showAudit: false,
        showFullDetails: true,
      },
    });
  }, []);

  const handleSave = useCallback(() => {
    if (!state.selectedReport) return;
    const newReport = executeUpdate(
      state.selectedReport,
      {
        status: state.editData.status || undefined,
        severity: state.editData.severity || undefined,
        adminNotes: state.editData.adminNotes,
      },
      state.fullDetailsEdit
    );
    dispatch({ type: "MERGE", payload: { selectedReport: newReport, mode: "view" } });
  }, [state.selectedReport, state.editData, state.fullDetailsEdit, executeUpdate]);

  const handleToggleSelectAll = useCallback(() => {
    const nextIds =
      state.selectedReportIds.length === filtered.length ? [] : filtered.map((r) => r.originalId || r.id);
    dispatch({ type: "SET", field: "selectedReportIds", value: nextIds });
  }, [state.selectedReportIds.length, filtered]);

  const handleToggleSelectReport = useCallback((id: string, e: React.MouseEvent | React.ChangeEvent) => {
    e.stopPropagation();
    dispatch({ type: "TOGGLE_SELECT_ID", id });
  }, []);

  return (
    <ReportManagementProvider
      state={state}
      setSearch={setField("search")}
      setFilterStatus={setField("filterStatus")}
      setFilterType={setField("filterType")}
      setSelectedReport={setField("selectedReport")}
    >
      <Flex h="100%" direction="column" bg="#f8fafc" fontFamily="'DM Sans', system-ui, sans-serif">
        <ReportFilterHeader
          search={state.search} setSearch={setField("search")}
          filterStatus={state.filterStatus} setFilterStatus={setField("filterStatus")}
          filterType={state.filterType} setFilterType={setField("filterType")}
          viewMode={state.viewMode} setViewMode={(v) => dispatch({ type: "MERGE", payload: { viewMode: v, selectedReport: null } })}
        />

        <Flex flex={1} px={{ base: 4, md: 8 }} pb={8} minH={0} gap={0} position="relative">
          {isError ? (
            <Center w="100%" h="100%" flex={1}><VStack gap={4}><AlertCircle size={40} color="#1e293b" /><Text fontSize="lg" fontWeight="bold">Failed to load reports</Text></VStack></Center>
          ) : state.viewMode === "active" ? (
            <>
              {showTable && (
                <ReportTable
                  filtered={filtered}
                  selectedReport={state.selectedReport}
                  selectedReportIds={state.selectedReportIds}
                  isLoading={isLoading}
                  isMounting={state.isMounting}
                  isError={isError}
                  onRowClick={openReport}
                  onToggleSelectAll={handleToggleSelectAll}
                  onToggleSelectReport={handleToggleSelectReport}
                />
              )}
              <AnimatePresence>
                {state.selectedReport && (
                  <DetailPanel
                    report={state.selectedReport}
                    mode={state.mode}
                    editData={state.editData}
                    fullDetailsEdit={state.fullDetailsEdit}
                    saved={saved}
                    showAudit={state.showAudit}
                    showFullDetails={state.showFullDetails}
                    showNotifications={state.showNotifications}
                    downloadingXml={downloadingXml}
                    downloadingPdf={downloadingPdf}
                    isRegenerating={regenerateMutation.isPending}
                    updateMutation={updateMutation}
                    isMobile={isMobile}
                    onClose={() => setField("selectedReport")(null)}
                    onSetMode={setField("mode")}
                    onEditDataChange={setField("editData")}
                    onFullDetailsChange={setField("fullDetailsEdit")}
                    onSetShowAudit={(val) =>
                      dispatch({
                        type: "SET",
                        field: "showAudit",
                        value: typeof val === "function" ? val(state.showAudit) : val,
                      })
                    }
                    onSetShowFullDetails={(val) =>
                      dispatch({
                        type: "SET",
                        field: "showFullDetails",
                        value: typeof val === "function" ? val(state.showFullDetails) : val,
                      })
                    }
                    onSetShowNotifications={(val) =>
                      dispatch({
                        type: "SET",
                        field: "showNotifications",
                        value: typeof val === "function" ? val(state.showNotifications) : val,
                      })
                    }
                    onDownloadXml={handleDownloadXml}
                    onDownloadPdf={handleDownloadPdf}
                    onRegenerate={handleRegenerate}
                    onSave={handleSave}
                    onOpenCodingModal={(idx: number) => {
                      dispatch({ type: "SET", field: "codingSymptomIndex", value: idx });
                      onCodingOpen();
                    }}
                    onOpenWhodrugModal={(idx: number) => {
                      dispatch({ type: "SET", field: "codingDrugIndex", value: idx });
                      onWhodrugOpen();
                    }}
                  />
                )}
              </AnimatePresence>
            </>
          ) : (
            <ArchiveTable onViewDetails={(path, ref) => setField("archivedDetails")({ storagePath: path, referenceId: ref })} />
          )}
        </Flex>

        <ArchiveDetailsModal archivedDetails={state.archivedDetails} onClose={() => setField("archivedDetails")(null)} loading={loadingArchiveDetails} data={fetchedArchivedDetails} />

        <MedDRAModal isOpen={isCodingOpen} onClose={onCodingClose} selectedReport={state.selectedReport} codingSymptomIndex={state.codingSymptomIndex} meddraQuery={state.meddraQuery} setMeddraQuery={setField("meddraQuery")} meddraResults={meddraResults as MedDRATerm[] | undefined} searchingMeddra={searchingMeddra} updateMutation={updateMutation} onSymptomUpdated={setField("selectedReport")} />

        <WhodrugModal isOpen={isWhodrugOpen} onClose={onWhodrugClose} selectedReport={state.selectedReport} codingProductIndex={state.codingDrugIndex} whodrugQuery={state.whodrugQuery} setWhodrugQuery={setField("whodrugQuery")} whodrugResults={whodrugResults} searchingWhodrug={searchingWhodrug} updateMutation={updateMutation} onProductUpdated={setField("selectedReport")} />

        <ImageZoomModal isOpen={isZoomOpen} onClose={onZoomClose} imageSrc="" />

        {showTable && <BulkToolbar selectedCount={state.selectedReportIds.length} downloadingBulk={downloadingBulk} onDownload={() => handleBulkDownload(state.selectedReportIds, reportsData, () => setField("selectedReportIds")([]))} onClear={() => setField("selectedReportIds")([])} />}
      </Flex>
    </ReportManagementProvider>
  );
}
