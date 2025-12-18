/**
 * This is jsDoc so other devs can easily understand what the function requires types and returns types
 */

/**
 * @param {string} walletAddress
 * @returns string
 */
export const formatWalletAddress = (walletAddress) => {
  return `${walletAddress.substring(0, 6)}...${walletAddress.substring(37)}`;
};

/**
 * @param {Date} dateTime
 * @returns string
 */
export const formatDateTime = (dateTime) => {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'medium',
  }).format(new Date(dateTime));
};

/**
 * @param {number} c
 * @param {number} l
 * @returns string[]
 */
export const calculatePagination = (c, l) => {

  const current = c ? c : 1;
  const firstPage = 1;
  const lastPage = l > 0 ? l : 1;
  const range = [];

  const delta = 2;

  const maxButton = 5;
  let left = current - delta > 1 ? current - delta : 1;
  let right = lastPage;
  if (current + delta < lastPage) {
    right = current + delta;
  }
  if (right < maxButton) {
    right = maxButton;
  }
  if (left + current > maxButton) {
    left = right - maxButton + 1;
  }

  if (lastPage < maxButton) {
    right = lastPage;
    left = 1;
  }

  for (let i = left; i <= right; i++) {
    range.push(`${i}`);
  }
  if (range[0] !== `${firstPage}`) {
    range[0] = '...';
  }
  if (range[range.length - 1] !== `${lastPage}`) {
    range[range.length - 1] = '...';
  }
  return range;
};
