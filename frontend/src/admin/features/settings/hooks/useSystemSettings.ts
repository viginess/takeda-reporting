import { useReducer, useEffect, useRef } from "react";
import { useToast, useDisclosure } from "@chakra-ui/react";
import { trpc } from "../../../../utils/config/trpc";
import { supabase } from "../../../../utils/config/supabaseClient";

import { type Section } from "../types";
import {
  initialSettingsState,
  settingsReducer,
  type Role,
  type SettingsFormState,
} from "./settingsReducer";

/**
 * useSystemSettings Hook
 *
 * Encapsulates all state, TRPC queries, and backend mutations for the System Settings page.
 */
export function useSystemSettings() {
  const [form, dispatch] = useReducer(settingsReducer, initialSettingsState);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setField = <K extends keyof SettingsFormState>(field: K) => (value: SettingsFormState[K]) =>
    dispatch({ type: "SET_FIELD", field, value });

  const flashSaved = () => {
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    dispatch({ type: "MERGE", payload: { unsaved: false, saved: true } });
    savedTimerRef.current = setTimeout(() => {
      dispatch({ type: "SET_FIELD", field: "saved", value: false });
    }, 3000);
  };

  useEffect(() => {
    const timer = setTimeout(() => dispatch({ type: "SET_FIELD", field: "isMounting", value: false }), 800);
    return () => {
      clearTimeout(timer);
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
  }, []);

  const { data: user } = trpc.admin.getMe.useQuery();
  const { data, isLoading, refetch } = trpc.admin.getSystemSettings.useQuery();
  const { data: adminUsers, refetch: refetchAdmins } = trpc.admin.getAdmins.useQuery(undefined, {
    enabled: user?.role === "super_admin",
  });
  const utils = trpc.useContext();

  const updateSettings = trpc.admin.updateSystemSettings.useMutation({
    onSuccess: () => { flashSaved(); refetch(); },
    onError: (error) => { toast({ title: "Error saving settings", description: error.message, status: "error", duration: 5000, isClosable: true }); },
  });

  const runArchivingManual = trpc.admin.runManualArchiving.useMutation({
    onSuccess: (res) => {
      toast({
        title: "Archiving complete",
        description: res.count > 0 ? `Successfully moved ${res.count} closed reports to the archive.` : "No closed reports were found to archive.",
        status: "success",
        duration: 4000,
        isClosable: true,
      });
      refetch();
    },
    onError: (err) => { toast({ title: "Archiving failed", description: err.message, status: "error", duration: 5000, isClosable: true }); },
  });

  const updateAdminRole = trpc.admin.updateAdminRole.useMutation({
    onSuccess: () => { toast({ title: "Role updated", status: "success", duration: 3000, isClosable: true }); refetchAdmins(); },
    onError: (err) => { toast({ title: "Update failed", description: err.message, status: "error", duration: 5000, isClosable: true }); },
  });

  const inviteAdmin = trpc.admin.inviteAdmin.useMutation({
    onSuccess: () => { toast({ title: "Invitation sent", status: "success", duration: 4000, isClosable: true }); dispatch({ type: "SET_FIELD", field: "inviteEmail", value: "" }); refetchAdmins(); },
    onError: (err: any) => { toast({ title: "Invitation failed", description: err.message, status: "error", duration: 5000, isClosable: true }); },
  });

  const updateAdminProfile = trpc.admin.updateAdminProfile.useMutation({
    onSuccess: () => { utils.admin.getAdmins.invalidate(); utils.admin.getMe.invalidate(); flashSaved(); },
    onError: (error) => { toast({ title: "Error saving profile", description: error.message, status: "error", duration: 5000, isClosable: true }); },
  });

  const toggleTwoFactor = trpc.admin.toggleTwoFactor.useMutation({
    onSuccess: () => { utils.admin.getMe.invalidate(); },
    onError: (err) => { toast({ title: "Failed to update 2FA", description: err.message, status: "error" }); },
  });

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user: authUser } }) =>
      dispatch({ type: "SET_FIELD", field: "userId", value: authUser?.id || null })
    );
  }, []);

  const syncDataToState = () => {
    if (!data) return;
    const clinical = data.clinicalConfig || {};
    const notifs = data.notificationThresholds || {};
    dispatch({
      type: "MERGE",
      payload: {
        retention: clinical.retention || "24 months",
        sessionTimeout: clinical.sessionTimeout || "60 min",
        maxLoginAttempts: clinical.maxLoginAttempts || "5",
        passwordExpiry: clinical.passwordExpiry || "90 days",
        meddraVersion: clinical.meddraVersion || "29.1",
        lockoutCooldown: clinical.lockoutCooldown || "30 min",
        senderId: clinical.senderId || "CLINSOLUTION-DEFAULT",
        receiverId: clinical.receiverId || "EVHUMAN",
        smtpHost: clinical.smtpHost || "",
        smtpPort: clinical.smtpPort || "587",
        smtpUser: clinical.smtpUser || "",
        smtpPass: clinical.smtpPass || "",
        smtpFrom: clinical.smtpFrom || "",
        urgentAlerts: notifs.urgentAlerts !== false,
        alertThreshold: notifs.alertThreshold || "All Severities",
        notifyOnApproval: notifs.notifyOnApproval !== false,
      },
    });
  };

  useEffect(() => {
    syncDataToState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  useEffect(() => {
    if (user) {
      dispatch({
        type: "MERGE",
        payload: {
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          userTwoFA: !!user.twoFactorEnabled,
        },
      });
    }
  }, [user]);

  const track = (fn: () => void) => {
    fn();
    dispatch({ type: "MERGE", payload: { unsaved: true, saved: false } });
  };

  const { data: meddraVersionsData } = trpc.reference.getMeddraVersions.useQuery();
  const meddraVersions = meddraVersionsData || [];

  const handleNavClick = (id: Section) => {
    if (form.unsaved && id !== form.active) {
      dispatch({ type: "SET_FIELD", field: "pendingSection", value: id });
      onOpen();
    } else {
      dispatch({ type: "SET_FIELD", field: "active", value: id });
    }
  };

  const handleSave = async () => {
    await updateSettings.mutateAsync({
      notificationThresholds: {
        urgentAlerts: form.urgentAlerts,
        alertThreshold: form.alertThreshold,
        notifyOnApproval: form.notifyOnApproval,
        emailDigest: data?.notificationThresholds.emailDigest || false,
        digestFrequency: data?.notificationThresholds.digestFrequency || "Daily",
        smsAlerts: data?.notificationThresholds.smsAlerts || false,
      },
      clinicalConfig: {
        retention: form.retention,
        sessionTimeout: form.sessionTimeout,
        maxLoginAttempts: form.maxLoginAttempts,
        passwordExpiry: form.passwordExpiry,
        meddraVersion: form.meddraVersion,
        lockoutCooldown: form.lockoutCooldown,
        senderId: form.senderId,
        receiverId: form.receiverId,
        smtpHost: form.smtpHost,
        smtpPort: form.smtpPort,
        smtpUser: form.smtpUser,
        smtpPass: form.smtpPass,
        smtpFrom: form.smtpFrom,
      },
    });

    if (form.userId) {
      await updateAdminProfile.mutateAsync({ firstName: form.firstName, lastName: form.lastName });
      if (form.userTwoFA !== !!user?.twoFactorEnabled) {
        await toggleTwoFactor.mutateAsync({ enabled: form.userTwoFA });
      }
    }

    const roleEntries = Object.entries(form.roleChanges);
    if (roleEntries.length > 0) {
      for (const [adminId, role] of roleEntries) await updateAdminRole.mutateAsync({ adminId, role });
      dispatch({ type: "SET_FIELD", field: "roleChanges", value: {} });
    }

    flashSaved();
    toast({ title: "Settings updated", description: "Your changes have been saved successfully.", status: "success", duration: 3000, isClosable: true });
    refetch();
  };

  const handleDiscard = () => {
    syncDataToState();
    const profile = adminUsers && form.userId ? adminUsers.find((a: any) => a.id === form.userId) : null;
    dispatch({
      type: "MERGE",
      payload: {
        ...(profile ? { firstName: profile.firstName || "", lastName: profile.lastName || "" } : {}),
        roleChanges: {},
        unsaved: false,
        ...(form.pendingSection ? { active: form.pendingSection, pendingSection: null } : {}),
      },
    });
    onClose();
  };

  return {
    state: { ...form, isOpen, isLoading, user, data, adminUsers, meddraVersions },
    actions: {
      setActive: setField("active"),
      setPendingSection: setField("pendingSection"),
      onClose,
      track,
      handleNavClick,
      handleSave,
      handleDiscard,
      setSenderId: setField("senderId"),
      setReceiverId: setField("receiverId"),
      setRetention: setField("retention"),
      setFirstName: setField("firstName"),
      setLastName: setField("lastName"),
      setSessionTimeout: setField("sessionTimeout"),
      setMaxLoginAttempts: setField("maxLoginAttempts"),
      setPasswordExpiry: setField("passwordExpiry"),
      setMeddraVersion: setField("meddraVersion"),
      setLockoutCooldown: setField("lockoutCooldown"),
      setSmtpHost: setField("smtpHost"),
      setSmtpPort: setField("smtpPort"),
      setSmtpUser: setField("smtpUser"),
      setSmtpPass: setField("smtpPass"),
      setSmtpFrom: setField("smtpFrom"),
      setInviteEmail: setField("inviteEmail"),
      setInviteRole: setField("inviteRole"),
      setUrgentAlerts: setField("urgentAlerts"),
      setAlertThreshold: setField("alertThreshold"),
      setNotifyOnApproval: setField("notifyOnApproval"),
      setUserTwoFA: setField("userTwoFA"),
      setRoleChanges: (updater: Record<string, Role> | ((prev: any) => any)) =>
        dispatch({ type: "UPDATE_ROLE_CHANGES", updater }),
    },
    mutations: {
      runArchivingManual, updateAdminRole, inviteAdmin, updateAdminProfile, toggleTwoFactor, updateSettings,
    },
  };
}
