"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { BookingWizardProvider, useBookingWizardContext } from "./context/BookingWizardContext";
import BookingStepper from "./components/BookingStepper";
import BookingFooterActions from "./components/BookingFooterActions";
import Step1ServiceSelection from "./components/steps/Step1ServiceSelection";
import Step2DateTimeSelection from "./components/steps/Step2DateTimeSelection";
import Step3ProfileSelection from "./components/steps/Step3ProfileSelection";
import Step4Confirmation from "./components/steps/Step4Confirmation";
import Step5PaymentMethod from "./components/steps/Step5PaymentMethod";
import Step6PaymentRedirect from "./components/Step6PaymentRedirect";
import PatientProfileDetailModal from "./components/modals/PatientProfileDetailModal";
import BookingTypeModal from "./components/modals/BookingTypeModal";
import FamilyBookingView from "./components/FamilyBookingView";

function BookingWizardContent() {
  const wizard = useBookingWizardContext();
  const {
    step,
    setStep,
    error,
    // Step 1 props
    selectedSpecialtyId,
    specialty,
    chooseSpecialty,
    specialtyList,
    selectedBranchId,
    appointmentBranches,
    facilityPackages,
    chooseBranch,
    branchName,
    directory,
    specialtyServices,
    visibleSpecialtyServices,
    specialtyService,
    setSpecialtyService,
    dates,
    date,
    chooseDate,
    slots,
    time,
    selectTimeSlot,
    doctor,
    setDoctor,
    availableDoctors,
    selectedDoctorSlotId,
    setSelectedDoctorSlotId,
    isFollowupMode,
    followupDiagnosis,
    followupLastVisitDate,
    activeProfile,
    bookingFlow,
    choosesDoctor,
    doctors,
    filteredDoctors,
    chooseDoctor,
    loadingDoctors,
    isHealthPackage,
    healthPackage,
    setHealthPackage,
    setHealthPackageBranchId,
    healthPackageSchedule,
    healthPackageSlot,

    monthIndex,
    setMonthIndex,
    availableMonths,
    calendarGrid,

    // Step 3 props
    profiles,
    setProfiles,
    selectedProfileId,
    setSelectedProfileId,
    selectedProfile,
    profileGroup,
    setProfileGroup,
    showNewProfile,
    setShowNewProfile,
    profileForm,
    createProfile,
    pending,
    viewingProfile,
    setViewingProfile,

    // Slot error
    slotError,
    retryLoadSlots,

    // Step 4 & 5 props
    appliedVoucher,
    setAppliedVoucher,
    paymentMethod,
    setPaymentMethod,
  } = wizard;
  const previousStep = React.useRef(step);
  React.useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    if (bookingFlow === "family") return;

    const frame = window.requestAnimationFrame(() => {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [step, bookingFlow]);

  const bookingMethodCode = bookingFlow === "online-consultation"
    ? "ONLINE_CONSULTATION"
    : bookingFlow === "doctor" || bookingFlow === "followup"
      ? "CONSULTATION"
      : bookingFlow === "health-package"
        ? "HEALTH_PACKAGE"
        : bookingFlow === "after-hours"
          ? "AFTER_HOURS"
          : "SPECIALTY_EXAM";

  if (bookingFlow === "family") {
    return <FamilyBookingView />;
  }

  return (
    <div className="min-h-screen bg-[#f5f8f5] py-4 sm:py-6">
      <div className="mx-auto max-w-7xl px-2 sm:px-4">
        {/* STEPPER HEADER */}
        <BookingStepper />

        {/* ERROR NOTIFICATION */}
        {error && (
          <div className="mx-auto mb-4 max-w-4xl rounded-lg border border-red-200 bg-red-50 p-3 text-center text-xs font-semibold text-red-600 sm:text-sm">
            {error}
          </div>
        )}

        {/* MAIN WIZARD BODY */}
        <div className="mx-auto max-w-[1000px] overflow-hidden rounded-md border border-slate-200/90 bg-white shadow-2xs">
          <div className="p-3 sm:p-5">
            {step === 1 && (
              <Step1ServiceSelection
                selectedSpecialtyId={selectedSpecialtyId}
                specialty={specialty}
                chooseSpecialty={chooseSpecialty}
                specialtyList={specialtyList}
                selectedBranchId={selectedBranchId}
                appointmentBranches={appointmentBranches}
                chooseBranch={chooseBranch}
                branchName={branchName}
                directory={directory}
                specialtyServices={specialtyServices}
                visibleSpecialtyServices={visibleSpecialtyServices}
                specialtyService={specialtyService}
                setSpecialtyService={setSpecialtyService}
                dates={dates}
                date={date}
                chooseDate={chooseDate}
                todayStr={`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`}
                slots={slots}
                time={time}
                selectTimeSlot={selectTimeSlot}
                doctor={doctor}
                setDoctor={setDoctor}
                availableDoctors={availableDoctors}
                selectedDoctorSlotId={selectedDoctorSlotId}
                setSelectedDoctorSlotId={setSelectedDoctorSlotId}
                isFollowupMode={isFollowupMode}
                followupDiagnosis={followupDiagnosis}
                followupLastVisitDate={followupLastVisitDate}
                activeProfile={activeProfile}
                bookingFlow={bookingFlow}
                choosesDoctor={choosesDoctor}
                doctors={doctors}
                filteredDoctors={filteredDoctors}
                chooseDoctor={chooseDoctor}
                loadingDoctors={loadingDoctors}
                monthIndex={monthIndex}
                setMonthIndex={setMonthIndex}
                availableMonths={availableMonths}
                calendarGrid={calendarGrid}
                isHealthPackage={isHealthPackage}
                healthPackage={healthPackage}
                facilityPackages={facilityPackages}
                onSelectHealthPackage={(pkg) => {
                  setHealthPackage(pkg);
                  if (pkg?.branchId) {
                    setHealthPackageBranchId(pkg.branchId);
                  }
                }}
              />
            )}

            {step === 2 && (
              <Step2DateTimeSelection
                specialty={specialty}
                selectedSpecialtyId={selectedSpecialtyId}
                selectedBranchId={selectedBranchId}
                branchName={branchName}
                directory={directory}
                specialtyService={specialtyService}
                dates={dates}
                date={date}
                chooseDate={chooseDate}
                todayStr={new Date().toISOString().split("T")[0]}
                slots={slots}
                time={time}
                selectTimeSlot={selectTimeSlot}
                doctor={doctor}
                setDoctor={setDoctor}
                availableDoctors={availableDoctors}
                selectedDoctorSlotId={selectedDoctorSlotId}
                setSelectedDoctorSlotId={setSelectedDoctorSlotId}
                bookingFlow={bookingFlow}
                choosesDoctor={choosesDoctor}
                isHealthPackage={isHealthPackage}
                healthPackage={healthPackage}
                onBackToService={() => setStep(1)}
                slotError={slotError}
                onRetrySlots={retryLoadSlots}
              />
            )}

            {step === 3 && (
              <Step3ProfileSelection
                profiles={profiles}
                selectedProfileId={selectedProfileId}
                setSelectedProfileId={setSelectedProfileId}
                profileGroup={profileGroup}
                setProfileGroup={setProfileGroup}
                showNewProfile={showNewProfile}
                setShowNewProfile={setShowNewProfile}
                newProfile={profileForm.newProfile}
                setNewProfile={profileForm.setNewProfile}
                createProfile={createProfile}
                pending={pending}
                handleScannedDocument={profileForm.handleScannedDocument}
                onViewProfile={(p) => setViewingProfile(p)}
                provincesList={profileForm.provincesList}
                wardsList={profileForm.wardsList}
                handleProvinceChange={profileForm.handleProvinceChange}
                handleWardChange={profileForm.handleWardChange}
                doctor={doctor}
                specialty={specialty}
                specialtyService={specialtyService}
                isHealthPackage={isHealthPackage}
                healthPackage={healthPackage}
                selectedBranchId={selectedBranchId}
                directory={directory}
                date={date}
                time={time}
                slots={slots}
                choosesDoctor={choosesDoctor}
                branchName={branchName}
                healthPackageSchedule={healthPackageSchedule}
                healthPackageSlot={healthPackageSlot}
              />
            )}

            {step === 4 && (
              <Step4Confirmation
                isHealthPackage={isHealthPackage}
                bookingMethodCode={bookingMethodCode}
                healthPackage={healthPackage}
                healthPackageSchedule={healthPackageSchedule || null}
                healthPackageSlot={healthPackageSlot || null}
                selectedProfile={selectedProfile}
                doctor={doctor}
                specialtyService={specialtyService}
                choosesDoctor={choosesDoctor}
                date={date}
                time={time}
                slots={slots}
                branchName={branchName}
                onEditProfile={() => setStep(3)}
                appliedVoucher={appliedVoucher}
                onApplyVoucher={setAppliedVoucher}
              />
            )}

            {step === 5 && (
              <Step5PaymentMethod
                isHealthPackage={isHealthPackage}
                bookingMethodCode={bookingMethodCode}
                healthPackage={healthPackage}
                healthPackageSchedule={healthPackageSchedule || null}
                healthPackageSlot={healthPackageSlot || null}
                doctor={doctor}
                specialtyService={specialtyService}
                selectedProfile={selectedProfile}
                choosesDoctor={choosesDoctor}
                date={date}
                time={time}
                slots={slots}
                branchName={branchName}
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
                appliedVoucher={appliedVoucher}
              />
            )}

            {step === 6 && <Step6PaymentRedirect />}
          </div>

          <BookingFooterActions />
        </div>
      </div>

      <PatientProfileDetailModal
        profile={viewingProfile}
        isOpen={Boolean(viewingProfile)}
        onClose={() => setViewingProfile(null)}
        onProfileUpdated={(updated) => {
          setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
          setViewingProfile(updated);
        }}
        provincesList={profileForm.provincesList}
      />

      <BookingTypeModal />
    </div>
  );
}

export default function BookingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, isInitializing } = useAuth();
  const isFamilyBooking = (searchParams.get("flow") || searchParams.get("type")) === "family";

  React.useEffect(() => {
    if (!isFamilyBooking || isInitializing || isAuthenticated) return;
    const returnPath = `/dat-lich?${searchParams.toString()}`;
    router.replace(`/login?redirect=${encodeURIComponent(returnPath)}`);
  }, [isFamilyBooking, isInitializing, isAuthenticated, router, searchParams]);

  // Do not mount the wizard or load family profiles before authentication is ready.
  if (isFamilyBooking && (isInitializing || !isAuthenticated)) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center px-4 text-center text-slate-600" role="status">
        {isInitializing
          ? "Đang kiểm tra đăng nhập..."
          : "Vui lòng đăng nhập để đặt lịch khám gia đình. Đang chuyển đến trang đăng nhập..."}
      </div>
    );
  }

  return (
    <BookingWizardProvider>
      <BookingWizardContent />
    </BookingWizardProvider>
  );
}
