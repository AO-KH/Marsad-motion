// Sample data for the ROBOTAT front end, so the film can show its real screens (films/robotat-erp-intro).
// The codes follow the client's own seed (FRONTEND_FEATURES.md, docs/screenshots: sites WC6Q, WC7C, V9W6, QHP8,
// runs SITE_TASK_COND_R###, "Omer Admin", the 13 checklist items word for word). Everything else is plausible sample
// data, labelled "Sample data" in the film. No specs are invented: equipment widths and robot speeds are left empty.
// handle(method, path, query, body) answers one API call (path without /api/v1), or null for an unknown one.

const TODAY = '2026-12-18';
const at = (d, hm = '08:00') => `${d}T${hm}:00+03:00`;   // Riyadh time
const day = n => { const d = new Date(Date.UTC(2026, 11, 18)); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
const audit = (d = '2026-10-09') => ({ created_at: at(d), updated_at: at(d, '16:40'), created_by: 'omer.admin', updated_by: 'omer.admin' });

const ME = { id: 1, user_code: 'USR-0001', email: 'omer@robotat.sa', first_name: 'Omer', last_name: 'Admin', phone: null,
  role_id: 1, role_code: 'ADMIN', client_id: null, client_code: null, operator_id: null, locale: 'en', is_active: true,
  is_available: true, ...audit('2026-01-04') };

const SITES = [
  { id: 1, site_code: 'WC6Q', name: 'WC6Q', region: 'Riyadh', site_type: 'Agricultural', latitude: 24.152, longitude: 47.312, area_ha: 42 },
  { id: 2, site_code: 'WC7C', name: 'WC7C', region: 'Al-Qassim', site_type: 'Agricultural', latitude: 26.331, longitude: 43.968, area_ha: 36.5 },
  { id: 3, site_code: 'V9W6', name: 'V9W6', region: 'Eastern Province', site_type: 'Agricultural', latitude: 25.383, longitude: 49.587, area_ha: 28 },
  { id: 4, site_code: 'QHP8', name: 'QHP8', region: 'Riyadh', site_type: 'Solar', latitude: 25.902, longitude: 45.101, area_ha: 64 },
].map(s => ({ address: null, country: 'Saudi Arabia', is_active: true, ...s, ...audit() }));
const siteBy = k => SITES.find(s => s.id === k || s.site_code === k);
const siteSum = s => ({ id: s.id, site_code: s.site_code, name: s.name });

const PLOTS = [
  { id: 1, site_id: 1, plot_code: 'PLOT_001', name: 'North field', plot_type: 'Open field', area_ha: 12.5, length_m: 500, width_m: 250, crop_type: 'Alfalfa' },
  { id: 2, site_id: 1, plot_code: 'PLOT_005', name: 'South field', plot_type: 'Open field', area_ha: 9.6, length_m: 400, width_m: 240, crop_type: 'Rhodes grass' },
  { id: 3, site_id: 2, plot_code: 'PLOT_002', name: 'Palm rows A', plot_type: 'Orchard', area_ha: 9.8, length_m: 420, width_m: 233, crop_type: 'Date palm' },
  { id: 4, site_id: 3, plot_code: 'PLOT_003', name: 'Block 3', plot_type: 'Open field', area_ha: 8, length_m: 320, width_m: 250, crop_type: 'Tomato' },
  { id: 5, site_id: 4, plot_code: 'PLOT_004', name: 'Array rows 1–12', plot_type: 'Solar array', area_ha: 16, length_m: 640, width_m: 250, crop_type: null },
  { id: 6, site_id: 2, plot_code: 'PLOT_006', name: 'Palm rows B', plot_type: 'Orchard', area_ha: 7.4, length_m: 370, width_m: 200, crop_type: 'Date palm' },
].map(p => ({ description: null, area_computed: false, irrigation_type_id: 1, corridor_width_m: 3.5, turnaround_m: 6,
  surface_drip_in_path: false, suitability: 'pass', needs_survey: false, surveyed_at: at('2026-10-12'), suitability_notes: null,
  is_active: true, ...p, ...audit() }));
const plotBy = k => PLOTS.find(p => p.id === +k || p.plot_code === k);
const plotSum = p => ({ id: p.id, plot_code: p.plot_code, name: p.name, plot_type: p.plot_type, area_ha: p.area_ha, crop_type: p.crop_type,
  is_active: true, created_at: p.created_at, updated_at: p.updated_at });

const TASKS = [
  { task_code: 'MOW', description: 'Mowing', category: 'Vegetation', is_active: true },
  { task_code: 'TIL', description: 'Tillage', category: 'Soil', is_active: true },
  { task_code: 'SPR', description: 'Spraying', category: 'Crop protection', is_active: true },
];
const VEG = [{ id: 1, code: 'LGT', description: 'Light vegetation' }, { id: 2, code: 'MED', description: 'Medium vegetation' }, { id: 3, code: 'HVY', description: 'Heavy vegetation' }];
const WIN = [{ id: 1, code: 'AM', description: 'Morning window' }, { id: 2, code: 'PM', description: 'Afternoon window' }, { id: 3, code: 'NT', description: 'Night window' }];

// runs: [code, site, plot, task, veg, days ago, start, minutes, ha, status]
const RUNS = [
  ['WC6Q_MOW_LGT_R014', 1, 1, 'MOW', 1, 2, '07:10', 225, 0.52, 'completed'],
  ['WC6Q_MOW_LGT_R015', 1, 1, 'MOW', 1, 1, '07:05', 210, 0.49, 'under_review'],
  ['WC7C_SPR_LGT_R006', 2, 3, 'SPR', 1, 1, '06:40', 150, 1.8, 'under_review'],
  ['V9W6_TIL_MED_R004', 3, 4, 'TIL', 2, 0, '07:30', null, null, 'in_progress'],
  ['QHP8_MOW_MED_R009', 4, 5, 'MOW', 2, 0, '06:50', null, null, 'in_progress'],
  ['WC6Q_TIL_LGT_R003', 1, 2, 'TIL', 1, -1, '07:00', null, null, 'pending'],
  ['WC7C_MOW_LGT_R007', 2, 6, 'MOW', 1, -1, '15:30', null, null, 'pending'],
  ['WC6Q_MOW_LGT_R013', 1, 1, 'MOW', 1, 5, '07:15', 232, 0.55, 'approved'],
  ['V9W6_TIL_MED_R003', 3, 4, 'TIL', 2, 6, '07:20', 260, 0.71, 'approved'],
  ['QHP8_MOW_MED_R008', 4, 5, 'MOW', 2, 8, '06:45', 240, 0.6, 'approved'],
].map(([run_code, site_id, plot_id, task_code, veg, ago, hm, mins, ha, status], i) => {
  const d = day(ago), s = siteBy(site_id), p = plotBy(plot_id);
  const end = mins ? new Date(Date.parse(at(d, hm)) + mins * 60000).toISOString().replace('.000', '') : null;
  return { id: 40 + i, run_code, site_id, plot_id, site_name: s.name, plot_name: p.plot_code, task_code, vegetation_code_id: veg,
    window_code_id: 1, start_time: at(d, hm), end_time: end, status, total_minutes: mins,
    completed_ha: ha, suitability_override_reason: null, suitability_override_at: null, ...audit(d) };
});
const runBy = k => RUNS.find(r => r.id === +k || r.run_code === k);

const CHECK = [
  ['PRE_01', 'Complete Daily HSE Sheet', 'Fill out the Daily HSE sheet: pre-start meeting, exclusion zone plan, emergency button test, charging safety.'],
  ['PRE_02', 'Battery Inspection', 'Firmly secured inside the compartment, terminals tightly connected, no loose wires.'],
  ['PRE_03', 'Tracks Inspection', 'No cracks, tears or irregular wear; tension correct; alignment with the steering system; no stuck debris.'],
  ['PRE_04', 'Mounted Attachment Inspection', 'Securely bolted; power and control cables connected and secured inside the rear junction box; wires routed through the designated slot.'],
  ['PRE_05', 'Secure Work Area', 'Work area clear of personnel and obstacles; exclusion zone established.'],
  ['PRE_06', 'Create and Document Run', 'Create the Run_ID, fill the Run Registry and Run Setup sheets, and take before-work photos.'],
  ['PRE_07', 'Emergency Button Test (E-Stop)', 'Press the E-Stop and verify the blade/tool stops; record the result in HSE_Daily.'],
  ['POST_01', 'Stop and Turn Off Robot', 'Stop the robot and turn it off completely before touching any attachment.'],
  ['POST_02', 'Tracks and Cables Inspection', 'Inspect tracks (damage, tension, debris) and cables/connectors; record notes.'],
  ['POST_03', 'Battery Inspection', 'Check final charge level; no swelling, leakage or abnormal odor. Stop usage immediately on any sign of damage.'],
  ['POST_04', 'Complete Data Collection File', 'Complete the Run Registry (end time, completed task, completion percentage, file names), the Time Motion sheet, the task quality sheet, and after-work photos.'],
  ['POST_05', 'Copy Run Files', 'Copy the telemetry file as Run_ID.csv and the photos folder as Run_ID_photos to shared storage at the end of the shift.'],
  ['POST_06', 'Clean Robot', 'Remove the battery first; wash with low-pressure water only; let the robot dry in the sun for at least 2 hours.'],
];
const state = { answered: 13, shares: [] };   // the capture script flips these between states
const checklist = (run, answered = state.answered) => ({ run_id: run.id, run_code: run.run_code, captured: answered === 13,
  captured_at: answered === 13 ? run.end_time : null,
  items: CHECK.map(([item_code, title, detail], i) => ({ item_code, title, detail, result: i < answered ? true : null, notes: null })) });

const ROBOTS = [
  { id: 1, robot_code: 'SHADDAD-01', name: 'Shaddad 01', site: 1, use: null },
  { id: 2, robot_code: 'SHADDAD-02', name: 'Shaddad 02', site: 3, use: 43 },
  { id: 3, robot_code: 'SHADDAD-03', name: 'Shaddad 03', site: 4, use: 44 },
  { id: 4, robot_code: 'SHADDAD-04', name: 'Shaddad 04', site: 2, use: null },
  { id: 5, robot_code: 'SHADDAD-05', name: 'Shaddad 05', site: 1, use: null },
  { id: 6, robot_code: 'SHADDAD-06', name: 'Shaddad 06', site: 2, use: null },
].map(r => ({ id: r.id, robot_code: r.robot_code, name: r.name, robot_type: 'Field robot', model: 'Shaddad',
  serial_number: `SHD-${String(140 + r.id * 7).padStart(4, '0')}`, max_speed_mps: null, is_active: true,
  is_available: r.id !== 6, current_run_id: r.use, is_in_use: !!r.use, is_operational: true, _site: r.site, ...audit('2026-03-02') }));
const robotBy = k => ROBOTS.find(r => r.id === +k || r.robot_code === k);
const strip = o => { const { _site, ...x } = o; return x; };
const READY = { availability: true, equipment: true, battery: true, calibration: true };
const readiness = r => r.id === 6
  ? { is_ready: false, components: { ...READY, availability: false, calibration: false }, reasons: [
      { component: 'availability', code: 'availability', message: 'Robot is marked unavailable.', blocking: true },
      { component: 'calibration', code: 'battery_calibration_stale', message: 'Battery calibration is older than 30 days.', blocking: false }] }
  : { is_ready: true, components: { ...READY }, reasons: [] };

const EQ_TYPES = [{ id: 1, code: 'GRASS_CUTTER', description: 'Grass cutter' }, { id: 2, code: 'CULTIVATOR', description: 'Cultivator' }, { id: 3, code: 'SPRAYER', description: 'Sprayer' }];
const EQ_STATUS = [{ id: 1, code: 'IN_SERVICE', description: 'In service' }, { id: 2, code: 'MAINTENANCE', description: 'Maintenance' }];
const EQUIPMENT = [
  ['EQ-GC-01', 'X-Grass Cutter 01', 1, 1], ['EQ-GC-02', 'X-Grass Cutter 02', 1, 3], ['EQ-CV-01', 'X-Cultivator 01', 2, 2],
  ['EQ-SP-01', 'X-Universal Sprayer 01', 3, 4],
].map(([equipment_code, name, type, robot], i) => ({ id: i + 1, equipment_code, name, serial_number: null, width_m: null,
  equipment_type_id: type, status_id: 1, current_robot_id: robot, is_active: true, is_operational: true,
  equipment_type: EQ_TYPES[type - 1], status: EQ_STATUS[0], current_robot: { id: robot, robot_code: robotBy(robot).robot_code, name: robotBy(robot).name },
  ...audit('2026-03-02') }));

const OPERATORS = [
  ['OP-001', 'Omar', "Ma'moun", ['self_operation', 'spraying', 'attachment_change']],
  ['OP-002', 'Faisal', 'Al-Qahtani', ['self_operation', 'attachment_change']],
  ['OP-003', 'Saad', 'Al-Dosari', ['self_operation', 'spraying']],
  ['OP-004', 'Nawaf', 'Al-Otaibi', ['self_operation', 'maintenance']],
].map(([operator_code, first_name, last_name, allowed_capabilities], i) => ({ id: i + 1, operator_code,
  first_name, last_name, email: null, phone: null, hire_date: '2026-02-01', emergency_contact: null, is_active: true,
  is_available: true, level_id: 2, certificate_no: `RBT-CERT-${String(31 + i).padStart(4, '0')}`, certificate_level_id: 2,
  certificate_issued_on: '2026-02-15', certificate_expires_on: '2027-08-15', certificate_suspended: false,
  certificate_level_code: 'L2', certificate_status: 'valid', allowed_capabilities, certificate_verified_by: 'omer.admin',
  certificate_verified_at: at('2026-02-15'), ...audit('2026-02-01') }));

const ALERTS = [
  { id: 11, site_id: 2, alert_type: 'frost_risk', severity: 'critical', window: ['2026-12-19T01:00:00Z', '2026-12-19T06:00:00Z'],
    message: 'خطر صقيع: يُتوقع أن تنخفض الحرارة إلى 1.6°م فجر السبت. أجّلوا الري الليلي وغطّوا الشتلات الحساسة.' },
  { id: 12, site_id: 1, alert_type: 'high_wind', severity: 'warning', window: ['2026-12-18T12:00:00Z', '2026-12-18T17:00:00Z'],
    message: 'رياح قوية: سرعة متوقعة 36 كم/س بعد الظهر، وهي فوق حدّ الرش. أجّلوا الرش إلى أن تهدأ الرياح.' },
  { id: 13, site_id: 3, alert_type: 'irrigation_need', severity: 'warning', window: ['2026-12-18T06:00:00Z', '2026-12-20T18:00:00Z'],
    message: 'احتياج ري: التبخر-نتح المرجعي 4.4 مم/يوم دون أمطار متوقعة خلال 3 أيام. راجعوا جدول الري.' },
].map(a => ({ id: a.id, site_id: a.site_id, weather_log_id: 900 + a.id, alert_type: a.alert_type, severity: a.severity,
  message: a.message, window_start: a.window[0], window_end: a.window[1], status: 'active', resolved_by: null, resolved_at: null }));

const BASELINES = [
  { id: 1, baseline_code: 'BL-MOW-001', task_code: 'MOW', plot_id: 1, traditional_ha: 0.5, traditional_time_min: 300, robot_ha: 0.5, robot_time_min: 215, traditional_cost_sar: 240, robot_cost_sar: 165, quality_score: 88 },
  { id: 2, baseline_code: 'BL-TIL-001', task_code: 'TIL', plot_id: 4, traditional_ha: 0.7, traditional_time_min: 330, robot_ha: 0.7, robot_time_min: 260, traditional_cost_sar: 310, robot_cost_sar: 230, quality_score: 84 },
  { id: 3, baseline_code: 'BL-SPR-001', task_code: 'SPR', plot_id: 3, traditional_ha: 1.8, traditional_time_min: 240, robot_ha: 1.8, robot_time_min: 150, traditional_cost_sar: 420, robot_cost_sar: 290, quality_score: 90 },
].map(b => ({ ...b, is_active: true, ...audit('2026-11-02') }));
const savings = b => ({ savings_sar: b.traditional_cost_sar - b.robot_cost_sar,
  savings_pct: +(100 * (b.traditional_cost_sar - b.robot_cost_sar) / b.traditional_cost_sar).toFixed(1),
  traditional_cost: b.traditional_cost_sar, robot_cost: b.robot_cost_sar, service_price_per_ha_sar: null,
  service_price_vs_traditional_pct: null, pricing_environment: 'sample', price_code: null });

const JOBS = [
  { id: 7, job_code: 'RPT-WC6Q-0007', site_id: 1, status: 'ready', progress_pct: 100, report_types: ['site_operations', 'kpi_summary', 'hse_summary'], d: day(0), hm: '09:12' },
  { id: 6, job_code: 'RPT-WC7C-0006', site_id: 2, status: 'ready', progress_pct: 100, report_types: ['site_operations', 'kpi_summary'], d: day(7), hm: '15:40' },
  { id: 5, job_code: 'RPT-V9W6-0005', site_id: 3, status: 'ready', progress_pct: 100, report_types: ['site_operations'], d: day(14), hm: '11:05' },
].map(({ d, hm, ...j }) => ({ ...j, error: null, created_at: at(d, hm), updated_at: at(d, hm), created_by: 'omer.admin', updated_by: 'omer.admin' }));

// the dashboard: totals that agree with the runs above, and the client's mowing-rate bands (0.15 / 0.13 / 0.09 ha/h)
const DASH = { total_sites: 4, total_plots: 6, total_runs: 38,
  runs_by_status: { approved: 24, completed: 5, under_review: 2, in_progress: 2, pending: 4, cancelled: 1 },
  total_ha_completed: 21.6, total_ha_planned: 30.4, total_hse_incidents: 0, runs_this_month: 13, area_completed_this_month: 7.4,
  fleet_availability_pct: 83, certificates_expiring_60d: 0,
  fleet_readiness: { total: 6, ready: 5, not_ready: 1, reasons: { availability: 1 } },
  measured_rate: { task_code: 'MOW', period: '30d', runs_measured: 9, avg_throughput_ha_per_hour: 0.142, target_ha_per_hour: 0.15,
    min_accept_ha_per_hour: 0.13, roadmap_baseline_ha_per_hour: 0.09, status: 'acceptable' } };
const SERIES = Array.from({ length: 30 }, (_, i) => {           // a steady month: 0-2 runs a day, none on Fridays
  const d = day(29 - i), dow = new Date(d).getUTCDay(), runs = dow === 5 ? 0 : [1, 2, 1, 0, 2, 1, 1, 2][i % 8];
  return { date: d, runs, area_completed_ha: +(runs * (0.48 + 0.06 * ((i * 7) % 5) / 4)).toFixed(2) };
});

const kpi = run => ({ run_id: run.id, run_code: run.run_code, site_code: siteBy(run.site_id).site_code, task_code: run.task_code,
  completed_ha: run.completed_ha, total_minutes: run.total_minutes, active_minutes: run.total_minutes ? Math.round(run.total_minutes * 0.96) : null,
  throughput_ha_per_hour: run.completed_ha ? +(run.completed_ha / (run.total_minutes / 60)).toFixed(3) : null, uptime_pct: 96,
  interventions_per_ha: 0, mtta_min: null, mtbf_hours: null, rework_pct: 3, dose_accuracy_pct: null, tillage_depth_cm: null,
  removal_pct: null, cost_per_ha_sar: null, cost_savings_vs_baseline_pct: null, hse_incidents: 0, quality_score: 88,
  productivity_score: 84, precision_score: 86, crop_safety_score: 92, efficiency_score: 81, reliability_score: 90, ease_score: 85,
  final_run_score: 86.4, calc_version: 3, calculated_at: run.end_time, is_stale: false });

const runDetail = run => {
  const s = siteBy(run.site_id), p = plotBy(run.plot_id), robot = ROBOTS[0], op = OPERATORS[0];
  return { ...run, site: siteSum(s), plot: plotSum(p),
    run_setup: { id: run.id, run_id: run.id, robot_id: robot.id, operator_id: op.id, equipment_id: 1, executor_certificate_no: op.certificate_no,
      planned_ha: 0.5, planned_duration_min: 220, speed_mps: null, working_width_m: null, equipment_code: 'EQ-GC-01',
      planned_duration_estimated: false, battery_id: 1, battery_code: 'BAT-01', battery_end_id: 1, battery_end_code: 'BAT-01',
      soc_start_pct: 98, soc_end_pct: 34, battery_swap_detected: false },
    time_motion: { id: run.id, run_id: run.id, actual_duration_min: run.total_minutes, planned_duration_min: 220, distance_m: null,
      speed_mps: null, working_area_ha: run.completed_ha, effective_speed_mps: null, consistency_flag: true },
    environment_reading: null, interventions: [], quality: null, hse: [], spray_gate: null, attachments: [] };
};

const T = {
  'GET /auth/me': () => ME,
  'GET /dashboard/': () => DASH,
  'GET /dashboard/timeseries': () => SERIES,
  'GET /runs/waiting': () => RUNS.filter(r => ['pending', 'under_review', 'completed'].includes(r.status)),
  'GET /runs/pending': () => RUNS.filter(r => r.status === 'pending'),
  'GET /runs/all': () => RUNS,
  'GET /runs/': () => RUNS,
  'GET /sites/': () => SITES,
  'GET /plots/': () => PLOTS,
  'GET /lookups/tasks': () => TASKS,
  'GET /lookups/vegetations': () => VEG,
  'GET /lookups/windows': () => WIN,
  'GET /lookups/equipment-types': () => EQ_TYPES,
  'GET /lookups/equipment-statuses': () => EQ_STATUS,
  'GET /robots/': () => ROBOTS.map(strip),
  'GET /equipment': () => EQUIPMENT,
  'GET /operators/': () => OPERATORS,
  'GET /field-alerts': () => ALERTS,
  'GET /baseline-runs/': () => BASELINES,
  'GET /reports/jobs': () => JOBS,
  'GET /identifications': () => [],
  'GET /hse-daily/': () => [],
  'GET /reports/shares': () => state.shares,
  'POST /reports/jobs/7/share': () => {
    const sh = { share_id: 31, job_id: 7, job_code: 'RPT-WC6Q-0007', site_id: 1, expires_at: '2027-01-17T09:12:00Z', revoked_at: null,
      is_active: true, access_count: 0, created_at: at(TODAY, '09:20'), created_by: 'omer.admin' };
    state.shares = [sh];
    return { share_id: 31, token: 'k7Q2mXa9Rt', url: '/api/v1/reports/shared/k7Q2mXa9Rt', expires_at: sh.expires_at };
  },
};
const P = [   // parameterised paths
  [/^\/sites\/([^/]+)\/plots$/, m => PLOTS.filter(p => p.site_id === siteBy(m[1]).id)],
  [/^\/sites\/([^/]+)$/, m => siteBy(m[1])],
  [/^\/plots\/([^/]+)$/, m => plotBy(m[1])],
  [/^\/runs\/([^/]+)\/details$/, m => runDetail(runBy(m[1]))],
  [/^\/runs\/(\d+)\/checklist$/, m => checklist(runBy(m[1]))],
  [/^\/runs\/(\d+)\/interventions$/, () => []],
  [/^\/runs\/(\d+)\/attachments$/, () => []],
  [/^\/runs\/(\d+)$/, m => runBy(m[1])],
  [/^\/kpi\/runs\/(\d+)$/, m => kpi(runBy(m[1]))],
  [/^\/robots\/([^/]+)\/details$/, m => { const r = robotBy(m[1]), s = siteBy(r._site);
    const own = RUNS.filter(x => x.site_id === s.id), runs = Array.from({ length: 26 }, (_, i) => {   // 23 of 26 runs completed
      const x = own[i % own.length], n = 26 - i, d = day(2 + i * 3), done = i >= 3;
      return { id: 200 + i, run_code: x.run_code.replace(/R\d+$/, 'R' + String(n).padStart(3, '0')), task_code: x.task_code,
        status: done ? 'approved' : x.status, start_time: at(d, '07:10'), end_time: done ? at(d, '10:55') : x.end_time,
        total_minutes: done ? 225 : x.total_minutes, completed_ha: done ? 0.52 : x.completed_ha, plot_id: x.plot_id, site_id: x.site_id,
        site_name: x.site_name, plot_name: x.plot_name, created_at: at(d), updated_at: at(d, '16:40') }; });
    return { ...strip(r), site: siteSum(s), sites: [siteSum(s)], runs, total_run_minutes: 5180, completed_runs: 23, health_score: 95,
      readiness: readiness(r) }; }],
  [/^\/robots\/([^/]+)$/, m => strip(robotBy(m[1]))],
  [/^\/baseline-runs\/(\d+)\/cost-savings$/, m => savings(BASELINES.find(b => b.id === +m[1]))],
  [/^\/reports\/jobs\/(\d+)$/, m => { const j = JOBS.find(x => x.id === +m[1]);
    return { ...j, started_at: j.created_at, finished_at: j.updated_at, artifacts: j.report_types.map((t, i) => ({ id: j.id * 10 + i,
      report_type: t, filename: `${j.job_code}-${t}.pdf`, content_type: 'application/pdf', size_bytes: [412000, 186000, 98000][i],
      checksum: null, ...audit(j.created_at.slice(0, 10)) })) }; }],
];
function handle(method, p, q, body) {
  const k = `${method} ${p}`;
  if (T[k]) return { json: T[k](q, body) };
  if (method === 'GET') for (const [re, fn] of P) { const m = p.match(re); if (m) { const v = fn(m, q, body); if (v !== undefined) return { json: v }; } }
  return null;
}
// runs in the page before the app: a signed-in session and the chosen language
function initScript({ lang }) {
  try {
    localStorage.setItem('robotat.access_token', 'sample-access');
    localStorage.setItem('robotat.refresh_token', 'sample-refresh');
    localStorage.setItem('robotat.locale', lang || 'en');
  } catch (e) {}
}
module.exports = { handle, initScript, initArgs: { lang: 'en' }, state, ME, SITES, PLOTS, RUNS, ROBOTS, TODAY };
