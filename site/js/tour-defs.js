/* SPDX-License-Identifier: GPL-3.0-only AND LicenseRef-HEUL-1.0 */
/**
 * Didaktikos · Definiciones declarativas de los 12 Tours Interactivos
 * ---------------------------------------------------------------------
 * Todos los textos usan exclusivamente claves i18n de site/js/tour-i18n.js
 * (cero texto literal en un solo idioma).
 */
(function (global) {
  "use strict";

  var T = global.DidakTour;
  if (!T || typeof T.register !== "function") return;

  function clickBatteryTab(tabKey) {
    return function () {
      var btn = document.querySelector('.battery-tab-btn[data-tab="' + tabKey + '"]');
      if (btn && !btn.classList.contains("active")) btn.click();
    };
  }

  function makeWiringSteps(introBodyKey) {
    return [
      { id: "canvas", target: "#sim_canvas_container", groupKey: "tour_g_wiring_canvas", titleKey: "tour_w_canvas_title", bodyKey: introBodyKey, placement: "auto", interactive: true, padding: 6, radius: 12 },
      { id: "check", target: "#btn_run_check", groupKey: "tour_g_wiring_bar", titleKey: "tour_w_check_title", bodyKey: "tour_w_check_body", tipKey: "tour_w_check_tip", placement: "bottom" },
      { id: "undo", target: "#btn_undo", groupKey: "tour_g_wiring_bar", titleKey: "tour_w_undo_title", bodyKey: "tour_w_undo_body", tipKey: "tour_w_undo_tip", placement: "bottom" },
      { id: "delete", target: "#btn_delete_mode", groupKey: "tour_g_wiring_bar", titleKey: "tour_w_delete_title", bodyKey: "tour_w_delete_body", placement: "bottom" },
      { id: "clear", target: "#btn_clear", groupKey: "tour_g_wiring_bar", titleKey: "tour_w_clear_title", bodyKey: "tour_w_clear_body", placement: "bottom" },
      { id: "solution", target: "#btn_solution", groupKey: "tour_g_wiring_bar", titleKey: "tour_w_solution_title", bodyKey: "tour_w_solution_body", placement: "bottom" },
      { id: "status", target: "#sim_status_bar", groupKey: "tour_g_wiring_canvas", titleKey: "tour_w_status_title", bodyKey: "tour_w_status_body", placement: "top" },
    ];
  }

  T.register("bevWiring", { version: 1, titleKey: "tour_name_bevWiring", steps: makeWiringSteps("tour_bev_wiring_intro_body") });
  T.register("bevPrinciples", { version: 1, titleKey: "tour_name_bevPrinciples", steps: makeWiringSteps("tour_bev_principles_intro_body") });
  T.register("hybridSeries", { version: 1, titleKey: "tour_name_hybridSeries", steps: makeWiringSteps("tour_hev_series_intro_body") });
  T.register("hybridParallel", { version: 1, titleKey: "tour_name_hybridParallel", steps: makeWiringSteps("tour_hev_parallel_intro_body") });
  T.register("hybridCombined", { version: 1, titleKey: "tour_name_hybridCombined", steps: makeWiringSteps("tour_hev_combined_intro_body") });

  T.register("batteryLab", {
    version: 1,
    titleKey: "tour_name_batteryLab",
    steps: [
      { id: "tutorial", target: "#btn_battery_tutorial", groupKey: "tour_g_bat_design", titleKey: "tour_bat_tutorial_title", bodyKey: "tour_bat_tutorial_body", placement: "bottom", beforeEnter: clickBatteryTab("design") },
      { id: "app", target: "#bat_app_select", groupKey: "tour_g_bat_design", titleKey: "tour_bat_app_title", bodyKey: "tour_bat_app_body", beforeEnter: clickBatteryTab("design"), interactive: true },
      { id: "chem", target: "#bat_chem_select", groupKey: "tour_g_bat_design", titleKey: "tour_bat_chem_title", bodyKey: "tour_bat_chem_body", tipKey: "tour_bat_chem_tip", beforeEnter: clickBatteryTab("design"), interactive: true },
      { id: "cell", target: "#bat_cell_select", groupKey: "tour_g_bat_design", titleKey: "tour_bat_cell_title", bodyKey: "tour_bat_cell_body", beforeEnter: clickBatteryTab("design"), interactive: true },
      { id: "cooling", target: "#bat_cooling_select", groupKey: "tour_g_bat_design", titleKey: "tour_bat_cooling_title", bodyKey: "tour_bat_cooling_body", beforeEnter: clickBatteryTab("design"), interactive: true },
      { id: "energy", target: "#bat_energy_range", groupKey: "tour_g_bat_design", titleKey: "tour_bat_energy_title", bodyKey: "tour_bat_energy_body", tipKey: "tour_bat_energy_tip", beforeEnter: clickBatteryTab("design"), interactive: true },
      { id: "vbus", target: "#bat_vbus_range", groupKey: "tour_g_bat_design", titleKey: "tour_bat_vbus_title", bodyKey: "tour_bat_vbus_body", tipKey: "tour_bat_vbus_tip", beforeEnter: clickBatteryTab("design"), interactive: true },
      { id: "pcont", target: "#bat_pcont_range", groupKey: "tour_g_bat_design", titleKey: "tour_bat_pcont_title", bodyKey: "tour_bat_pcont_body", beforeEnter: clickBatteryTab("design"), interactive: true },
      { id: "ppeak", target: "#bat_ppeak_range", groupKey: "tour_g_bat_design", titleKey: "tour_bat_ppeak_title", bodyKey: "tour_bat_ppeak_body", beforeEnter: clickBatteryTab("design"), interactive: true },
      { id: "soc_init", target: "#bat_soc_init_range", groupKey: "tour_g_bat_design", titleKey: "tour_bat_soc_init_title", bodyKey: "tour_bat_soc_init_body", beforeEnter: clickBatteryTab("design"), interactive: true },
      { id: "tamb", target: "#bat_tamb_range", groupKey: "tour_g_bat_design", titleKey: "tour_bat_tamb_title", bodyKey: "tour_bat_tamb_body", beforeEnter: clickBatteryTab("design"), interactive: true },
      { id: "loads_speed", target: "#aux_speed_range", groupKey: "tour_g_bat_loads", titleKey: "tour_bat_loads_speed_title", bodyKey: "tour_bat_loads_speed_body", beforeEnter: clickBatteryTab("loads"), interactive: true },
      { id: "loads_base", target: "#aux_base_whkm_range", groupKey: "tour_g_bat_loads", titleKey: "tour_bat_loads_base_title", bodyKey: "tour_bat_loads_base_body", beforeEnter: clickBatteryTab("loads"), interactive: true },
      { id: "loads_grid", target: "#aux_loads_grid", groupKey: "tour_g_bat_loads", titleKey: "tour_bat_loads_grid_title", bodyKey: "tour_bat_loads_grid_body", beforeEnter: clickBatteryTab("loads"), interactive: true },
      { id: "sim_play", target: "#sim_btn_play", groupKey: "tour_g_bat_sim", titleKey: "tour_bat_sim_controls_title", bodyKey: "tour_bat_sim_controls_body", beforeEnter: clickBatteryTab("simulation") },
      { id: "sim_profile", target: "#sim_profile_select", groupKey: "tour_g_bat_sim", titleKey: "tour_bat_sim_profile_title", bodyKey: "tour_bat_sim_profile_body", beforeEnter: clickBatteryTab("simulation"), interactive: true },
      { id: "sim_crate", target: "#sim_crate_range", groupKey: "tour_g_bat_sim", titleKey: "tour_bat_sim_crate_title", bodyKey: "tour_bat_sim_crate_body", beforeEnter: clickBatteryTab("simulation"), interactive: true },
      { id: "sim_charts", target: "#chart_voltage", groupKey: "tour_g_bat_sim", titleKey: "tour_bat_sim_charts_title", bodyKey: "tour_bat_sim_charts_body", beforeEnter: clickBatteryTab("simulation") },
      { id: "faults_groups", target: "#fault_groups_container", groupKey: "tour_g_bat_faults", titleKey: "tour_bat_faults_groups_title", bodyKey: "tour_bat_faults_groups_body", beforeEnter: clickBatteryTab("faults"), interactive: true },
      { id: "faults_bypass", target: "#bypass_runaway_toggle", groupKey: "tour_g_bat_faults", titleKey: "tour_bat_faults_bypass_title", bodyKey: "tour_bat_faults_bypass_body", beforeEnter: clickBatteryTab("faults"), interactive: true },
      { id: "faults_log", target: "#btn_clear_bms_logs", groupKey: "tour_g_bat_faults", titleKey: "tour_bat_faults_log_title", bodyKey: "tour_bat_faults_log_body", beforeEnter: clickBatteryTab("faults") },
      { id: "res_save", target: "#btn_save_design_comparison", groupKey: "tour_g_bat_results", titleKey: "tour_bat_res_save_title", bodyKey: "tour_bat_res_save_body", beforeEnter: clickBatteryTab("results") },
      { id: "res_csv", target: "#btn_export_csv", groupKey: "tour_g_bat_results", titleKey: "tour_bat_res_csv_title", bodyKey: "tour_bat_res_csv_body", beforeEnter: clickBatteryTab("results") },
      { id: "res_table", target: "#comparator_tbody", groupKey: "tour_g_bat_results", titleKey: "tour_bat_res_table_title", bodyKey: "tour_bat_res_table_body", beforeEnter: clickBatteryTab("results") },
    ],
  });

  T.register("autonomy", {
    version: 1,
    titleKey: "tour_name_autonomy",
    steps: [
      { id: "play", target: "#btn_auto_play", groupKey: "tour_g_auto_ctrl", titleKey: "tour_auto_play_title", bodyKey: "tour_auto_play_body", placement: "bottom" },
      { id: "reset", target: "#btn_auto_reset", groupKey: "tour_g_auto_ctrl", titleKey: "tour_auto_reset_title", bodyKey: "tour_auto_reset_body", placement: "bottom" },
      { id: "stage", target: "#auto_stage_svg", groupKey: "tour_g_auto_ctrl", titleKey: "tour_auto_stage_title", bodyKey: "tour_auto_stage_body", placement: "bottom" },
      { id: "profiles", target: "#auto_vehicle_profiles", groupKey: "tour_g_auto_params", titleKey: "tour_auto_profiles_title", bodyKey: "tour_auto_profiles_body", interactive: true },
      { id: "mass", target: "#param_mass_range", groupKey: "tour_g_auto_params", titleKey: "tour_auto_mass_title", bodyKey: "tour_auto_mass_body", interactive: true },
      { id: "bat", target: "#param_bat_range", groupKey: "tour_g_auto_params", titleKey: "tour_auto_bat_title", bodyKey: "tour_auto_bat_body", interactive: true },
      { id: "cd", target: "#param_cd_range", groupKey: "tour_g_auto_params", titleKey: "tour_auto_cd_title", bodyKey: "tour_auto_cd_body", interactive: true },
      { id: "af", target: "#param_af_range", groupKey: "tour_g_auto_params", titleKey: "tour_auto_af_title", bodyKey: "tour_auto_af_body", interactive: true },
      { id: "crr", target: "#param_crr_range", groupKey: "tour_g_auto_params", titleKey: "tour_auto_crr_title", bodyKey: "tour_auto_crr_body", interactive: true },
      { id: "cycles", target: "#auto_cycle_selector", groupKey: "tour_g_auto_route", titleKey: "tour_auto_cycles_title", bodyKey: "tour_auto_cycles_body", interactive: true },
      { id: "add_seg", target: "#btn_add_segment", groupKey: "tour_g_auto_route", titleKey: "tour_auto_addseg_title", bodyKey: "tour_auto_addseg_body" },
      { id: "route_list", target: "#auto_route_list", groupKey: "tour_g_auto_route", titleKey: "tour_auto_routelist_title", bodyKey: "tour_auto_routelist_body", interactive: true },
    ],
  });

  T.register("eprix", {
    version: 1,
    titleKey: "tour_name_eprix",
    steps: [
      { id: "root", target: ["#eprix_app_root", "#eprix_integrated_root"], groupKey: "tour_g_eprix", titleKey: "tour_eprix_root_title", bodyKey: "tour_eprix_root_body", tipKey: "tour_eprix_root_tip", interactive: true, padding: 4 },
    ],
  });

  T.register("simucanconnect", {
    version: 1,
    titleKey: "tour_name_simucanconnect",
    steps: [
      { id: "kpis", target: "#sc_kpi_health", groupKey: "tour_g_sc_kpi", titleKey: "tour_sc_kpis_title", bodyKey: "tour_sc_kpis_body", placement: "bottom" },
      { id: "domains_l", target: "#sc_domains_left", groupKey: "tour_g_sc_net", titleKey: "tour_sc_domains_l_title", bodyKey: "tour_sc_domains_l_body", interactive: true },
      { id: "gear", target: "#sc_cab_gear_up", groupKey: "tour_g_sc_cab", titleKey: "tour_sc_gear_title", bodyKey: "tour_sc_gear_body", interactive: true },
      { id: "lights", target: "#sc_cab_lights", groupKey: "tour_g_sc_cab", titleKey: "tour_sc_lights_title", bodyKey: "tour_sc_lights_body", interactive: true },
      { id: "aux", target: "#sc_cab_epb", groupKey: "tour_g_sc_cab", titleKey: "tour_sc_aux_title", bodyKey: "tour_sc_aux_body", interactive: true },
      { id: "cgw", target: "#sc_cgw_box", groupKey: "tour_g_sc_net", titleKey: "tour_sc_cgw_title", bodyKey: "tour_sc_cgw_body" },
      { id: "domains_r", target: "#sc_domains_right", groupKey: "tour_g_sc_net", titleKey: "tour_sc_domains_r_title", bodyKey: "tour_sc_domains_r_body", interactive: true },
      { id: "traffic", target: "#trafico", groupKey: "tour_g_sc_net", titleKey: "tour_sc_traffic_title", bodyKey: "tour_sc_traffic_body" },
    ],
  });

  T.register("simucanbus", {
    version: 1,
    titleKey: "tour_name_simucanbus",
    steps: [
      { id: "bar", target: '[data-tour="simucanbus.bar"]', groupKey: "tour_g_cb_conn", titleKey: "tour_cb_bar_title", bodyKey: "tour_cb_bar_body", placement: "bottom", interactive: true },
      { id: "tab_monitor", target: '[data-tour="simucanbus.tab.monitor"]', groupKey: "tour_g_cb_tabs", titleKey: "tour_cb_tab_monitor_title", bodyKey: "tour_cb_tab_monitor_body" },
      { id: "tab_dbc", target: '[data-tour="simucanbus.tab.dbc"]', groupKey: "tour_g_cb_tabs", titleKey: "tour_cb_tab_dbc_title", bodyKey: "tour_cb_tab_dbc_body" },
      { id: "tab_busUsage", target: '[data-tour="simucanbus.tab.busUsage"]', groupKey: "tour_g_cb_tabs", titleKey: "tour_cb_tab_usage_title", bodyKey: "tour_cb_tab_usage_body" },
      { id: "tab_errors", target: '[data-tour="simucanbus.tab.errors"]', groupKey: "tour_g_cb_tabs", titleKey: "tour_cb_tab_errors_title", bodyKey: "tour_cb_tab_errors_body" },
      { id: "tab_fileSender", target: '[data-tour="simucanbus.tab.fileSender"]', groupKey: "tour_g_cb_tabs", titleKey: "tour_cb_tab_sender_title", bodyKey: "tour_cb_tab_sender_body" },
      { id: "tab_recorder", target: '[data-tour="simucanbus.tab.recorder"]', groupKey: "tour_g_cb_tabs", titleKey: "tour_cb_tab_recorder_title", bodyKey: "tour_cb_tab_recorder_body" },
      { id: "tab_filters", target: '[data-tour="simucanbus.tab.filters"]', groupKey: "tour_g_cb_tabs", titleKey: "tour_cb_tab_filters_title", bodyKey: "tour_cb_tab_filters_body" },
      { id: "tab_serial", target: '[data-tour="simucanbus.tab.serial"]', groupKey: "tour_g_cb_tabs", titleKey: "tour_cb_tab_serial_title", bodyKey: "tour_cb_tab_serial_body" },
    ],
  });

  T.register("escaner_obd", {
    version: 1,
    titleKey: "tour_name_escaner_obd",
    blockedKey: "tour_blocked_exam",
    isBlocked: function (ctx) {
      return Boolean(ctx && typeof ctx.isExam === "function" && ctx.isExam());
    },
    steps: [
      { id: "modes", target: '[data-tour="escaner.modes"]', groupKey: "tour_g_esc_top", titleKey: "tour_esc_modes_title", bodyKey: "tour_esc_modes_body", placement: "bottom" },
      { id: "vehicle", target: '[data-tour="escaner.vehicle"]', groupKey: "tour_g_esc_top", titleKey: "tour_esc_vehicle_title", bodyKey: "tour_esc_vehicle_body", interactive: true },
      { id: "throttle", target: '[data-tour="escaner.throttle"]', groupKey: "tour_g_esc_top", titleKey: "tour_esc_throttle_title", bodyKey: "tour_esc_throttle_body", interactive: true },
      { id: "views", target: '[data-tour="escaner.views"]', groupKey: "tour_g_esc_views", titleKey: "tour_esc_views_title", bodyKey: "tour_esc_views_body" },
      { id: "nav", target: '[data-tour="escaner.nav"]', groupKey: "tour_g_esc_views", titleKey: "tour_esc_nav_title", bodyKey: "tour_esc_nav_body", beforeEnter: function (ctx) { if (ctx && ctx.setView) ctx.setView("scanner"); } },
      { id: "faults", target: '[data-tour="escaner.faults"]', groupKey: "tour_g_esc_top", titleKey: "tour_esc_faults_title", bodyKey: "tour_esc_faults_body", interactive: true },
      { id: "scope", target: '[data-tour="escaner.screen"]', groupKey: "tour_g_esc_scope", titleKey: "tour_esc_scope_panel_title", bodyKey: "tour_esc_scope_panel_body", beforeEnter: function (ctx) { if (ctx && ctx.setView) ctx.setView("scope"); }, waitFor: { timeoutMs: 1800 } },
      { id: "can", target: '[data-tour="escaner.screen"]', groupKey: "tour_g_esc_can", titleKey: "tour_esc_can_panel_title", bodyKey: "tour_esc_can_panel_body", beforeEnter: function (ctx) { if (ctx && ctx.setView) ctx.setView("can"); }, waitFor: { timeoutMs: 1800 } },
    ],
  });

  T.register("diag_amef", {
    version: 1,
    titleKey: "tour_name_diag_amef",
    steps: [
      { id: "search", target: "#f_q", groupKey: "tour_g_diag", titleKey: "tour_diag_search_title", bodyKey: "tour_diag_search_body", interactive: true },
      { id: "filters", target: "#f_system", groupKey: "tour_g_diag", titleKey: "tour_diag_filters_title", bodyKey: "tour_diag_filters_body", interactive: true },
      { id: "table", target: "#diag_tbody", groupKey: "tour_g_diag", titleKey: "tour_diag_table_title", bodyKey: "tour_diag_table_body" },
      { id: "tree", target: 'a[href="arbol.html"]', groupKey: "tour_g_diag", titleKey: "tour_diag_tree_title", bodyKey: "tour_diag_tree_body" },
      { id: "tree_sys", target: "#tree_sys_select", groupKey: "tour_g_diag_tree", titleKey: "tour_diag_tree_sys_title", bodyKey: "tour_diag_tree_sys_body", interactive: true },
      { id: "tree_reset", target: "#tree_reset_btn", groupKey: "tour_g_diag_tree", titleKey: "tour_diag_tree_reset_title", bodyKey: "tour_diag_tree_reset_body" },
      { id: "tree_stage", target: "#tree_stage", groupKey: "tour_g_diag_tree", titleKey: "tour_diag_tree_stage_title", bodyKey: "tour_diag_tree_stage_body", interactive: true },
    ],
  });

  T.register("hexapodo_cnn", {
    version: 1,
    titleKey: "tour_name_hexapodo_cnn",
    steps: [
      { id: "presets", target: "#hex_toolbar_bar", groupKey: "tour_g_hex_ctrl", titleKey: "tour_hex_presets_title", bodyKey: "tour_hex_presets_body", placement: "bottom", interactive: true },
      { id: "eq", target: "#hex_panel_eq", groupKey: "tour_g_hex_cnn", titleKey: "tour_hex_eq_title", bodyKey: "tour_hex_eq_body" },
      { id: "params", target: "#hex_panel_params", groupKey: "tour_g_hex_cnn", titleKey: "tour_hex_params_title", bodyKey: "tour_hex_params_body", interactive: true },
      { id: "canvas", target: "#main", groupKey: "tour_g_hex_ctrl", titleKey: "tour_hex_canvas_title", bodyKey: "tour_hex_canvas_body", tipKey: "tour_hex_canvas_tip", interactive: true, padding: 6 },
      { id: "opt", target: "#hex_panel_opt", groupKey: "tour_g_hex_opt", titleKey: "tour_hex_opt_title", bodyKey: "tour_hex_opt_body", interactive: true },
      { id: "matrix", target: "#hex_panel_mx", groupKey: "tour_g_hex_opt", titleKey: "tour_hex_matrix_title", bodyKey: "tour_hex_matrix_body", interactive: true },
    ],
  });

  T.register("iot_lab", {
    version: 1,
    titleKey: "tour_name_iot_lab",
    steps: [
      { id: "practices", target: "#iot_prac_tanks", groupKey: "tour_g_iot_ctrl", titleKey: "tour_iot_prac_title", bodyKey: "tour_iot_prac_body", placement: "bottom", interactive: true },
      { id: "board", target: "#iot_board_select", groupKey: "tour_g_iot_ctrl", titleKey: "tour_iot_board_title", bodyKey: "tour_iot_board_body", interactive: true },
      { id: "editor", target: "#iot_code_editor", groupKey: "tour_g_iot_code", titleKey: "tour_iot_editor_title", bodyKey: "tour_iot_editor_body", interactive: true },
      { id: "verify", target: "#iot_btn_verify", groupKey: "tour_g_iot_code", titleKey: "tour_iot_verify_title", bodyKey: "tour_iot_verify_body", interactive: true },
      { id: "sliders", target: "#iot_sliders_bar", groupKey: "tour_g_iot_sim", titleKey: "tour_iot_sliders_title", bodyKey: "tour_iot_sliders_body", interactive: true },
      { id: "how", target: "#iot_how_section", groupKey: "tour_g_iot_sim", titleKey: "tour_iot_how_title", bodyKey: "tour_iot_how_body" },
      { id: "cases", target: "#iot_cases_section", groupKey: "tour_g_iot_sim", titleKey: "tour_iot_cases_title", bodyKey: "tour_iot_cases_body", interactive: true },
    ],
  });
})(window);
