import Application, { APPLICATION_STATUSES } from "../models/Application.js";

export const ALLOWED_TRANSITIONS = {
  sent: ["viewed", "rejected"],
  viewed: ["interview", "rejected"],
  interview: ["accepted", "rejected"],
  accepted: [],
  rejected: [],
};

export const getNextStatuses = (status) => ALLOWED_TRANSITIONS[status] || [];

export const canTransition = (currentStatus, nextStatus) =>
  getNextStatuses(currentStatus).includes(nextStatus);

export const emptyStatusCounts = () =>
  APPLICATION_STATUSES.reduce((counts, status) => {
    counts[status] = 0;
    return counts;
  }, {});

export const countApplicationsByStatus = async (match) => {
  const rows = await Application.aggregate([
    { $match: match },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const counts = emptyStatusCounts();

  rows.forEach((row) => {
    counts[row._id] = row.count;
  });

  return counts;
};
