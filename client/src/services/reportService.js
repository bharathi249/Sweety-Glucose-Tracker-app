import api from './api';

export async function getDailyReport(date) {
  const { data } = await api.get('/reports/daily', { params: { date } });
  return data.data;
}

export async function getMonthToDateReport(params) {
  const query =
    typeof params === 'string'
      ? { date: params }
      : {
          startDate: params.startDate,
          endDate: params.endDate,
        };
  const { data } = await api.get('/reports/month-to-date', { params: query });
  return data.data;
}

export async function getMonthlyReport(date) {
  const { data } = await api.get('/reports/monthly', { params: { date } });
  return data.data;
}
