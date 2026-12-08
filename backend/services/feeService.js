/**
 * Computes the payable appointment fee.
 * - In-person visit: 100% of doctor's consultationFee
 * - Video visit: 80% of doctor's consultationFee, rounded to nearest rupee
 */
export const calculatePayableFee = (consultationFee, visitType) => {
  const baseFee = Number(consultationFee) || 0;
  if (visitType === 'video') {
    return Math.round(baseFee * 0.8);
  }
  return Math.round(baseFee);
};
