/**
 * Calculates payable fee from base consultationFee and visitType.
 * Video visits are 80% of consultationFee, rounded to the nearest rupee.
 */
export const calculatePayableFee = (consultationFee, visitType) => {
  const baseFee = Number(consultationFee) || 0;
  if (visitType === 'video') {
    return Math.round(baseFee * 0.8);
  }
  return Math.round(baseFee);
};

export const formatRupees = (amount) => {
  const numeric = Number(amount) || 0;
  return `₹${numeric.toLocaleString('en-IN')}`;
};
