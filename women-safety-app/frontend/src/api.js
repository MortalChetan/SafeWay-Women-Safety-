import axios from "axios";

const B = "http://localhost:3001";
const AI = "http://localhost:5001";

export const api = {
  // Routes
  getRoute: (source, destination) => axios.get(`${B}/route`, { params: { source, destination } }).then(r => r.data),
  // Safety
  getSafetyScore: (zone, time) => axios.get(`${B}/safety-score`, { params: { zone, time } }).then(r => r.data),
  // Reports
  submitReport: (data) => axios.post(`${B}/report`, data).then(r => r.data),
  getReports: () => axios.get(`${B}/reports`).then(r => r.data),
  upvoteReport: (id) => axios.post(`${B}/report/${id}/upvote`).then(r => r.data),
  // SOS
  sendSOS: (data) => axios.post(`${B}/sos`, data).then(r => r.data),
  getSOSAlerts: () => axios.get(`${B}/sos/alerts`).then(r => r.data),
  // Contacts
  getContacts: () => axios.get(`${B}/contacts`).then(r => r.data),
  addContact: (data) => axios.post(`${B}/contacts`, data).then(r => r.data),
  deleteContact: (id) => axios.delete(`${B}/contacts/${id}`).then(r => r.data),
  // Journey
  startJourney: (data) => axios.post(`${B}/journey/start`, data).then(r => r.data),
  endJourney: (id) => axios.post(`${B}/journey/${id}/end`).then(r => r.data),
  getActiveJourneys: () => axios.get(`${B}/journey/active`).then(r => r.data),
  // Fake Call
  triggerFakeCall: (data) => axios.post(`${B}/fake-call`, data).then(r => r.data),
  // Location
  getLocation: () => axios.get(`${B}/location`).then(r => r.data),
  // Alerts & Stats
  getDangerAlerts: () => axios.get(`${B}/danger-alerts`).then(r => r.data),
  getStats: () => axios.get(`${B}/stats`).then(r => r.data),
  getZones: () => axios.get(`${B}/zones`).then(r => r.data),
  getCities: () => axios.get(`${B}/cities`).then(r => r.data),
  getIncidents: (params) => axios.get(`${B}/incidents`, { params }).then(r => r.data),
  // AI
  predictRisk: (data) => axios.post(`${AI}/predict-risk`, data).then(r => r.data),
  getAILog: () => axios.get(`${B}/ai-log`).then(r => r.data),
};
