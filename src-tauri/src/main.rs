#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod app;
// audio module not used in apo-profile-switcher
mod error;
mod tray;

use app::{AppState, UiStatus};
// no audio types used here
use tauri::{Manager, State, WindowEvent};

fn emit_and_refresh(app: &tauri::AppHandle, status: &UiStatus) {
  if let Err(err) = tray::rebuild_tray(app, status) {
    tray::emit_error(app, &err.to_string());
  }
  if let Err(err) = app.emit_all("state-updated", status) {
    tray::emit_error(app, &format!("Failed to notify UI: {err}"));
  }
}

#[tauri::command]
fn get_status(state: State<AppState>) -> Result<UiStatus, String> {
  state.status().map_err(|err| err.to_string())
}

#[tauri::command]
fn toggle_config(app: tauri::AppHandle, state: State<AppState>, file_name: String) -> Result<UiStatus, String> {
  let status = state.toggle_config(&file_name).map_err(String::from)?;
  emit_and_refresh(&app, &status);
  Ok(status)
}

#[tauri::command]
fn set_allow_multiple(app: tauri::AppHandle, state: State<AppState>, allow: bool) -> Result<UiStatus, String> {
  let status = state.set_allow_multiple(allow).map_err(String::from)?;
  emit_and_refresh(&app, &status);
  Ok(status)
}

#[tauri::command]
fn uncheck_all(app: tauri::AppHandle, state: State<AppState>) -> Result<UiStatus, String> {
  let status = state.uncheck_all().map_err(String::from)?;
  emit_and_refresh(&app, &status);
  Ok(status)
}

#[tauri::command]
fn set_profiles_dir(app: tauri::AppHandle, state: State<AppState>, dir: String) -> Result<UiStatus, String> {
  let status = state.set_profiles_dir(dir).map_err(String::from)?;
  emit_and_refresh(&app, &status);
  Ok(status)
}

// audio sync commands removed in apo-profile-switcher

fn main() {
  let app_state = match AppState::initialize() {
    Ok(state) => state,
    Err(err) => {
      eprintln!("Failed to initialize: {err}");
      return;
    }
  };

  let initial_status = match app_state.status() {
    Ok(status) => status,
    Err(err) => {
      eprintln!("Failed to read initial status: {err}");
      return;
    }
  };

  let initial_tray = tray::build_tray(&initial_status);

  tauri::Builder::default()
    .manage(app_state)
    .system_tray(initial_tray)
    .on_window_event(|event| {
      if let WindowEvent::CloseRequested { api, .. } = event.event() {
        let _ = event.window().hide();
        api.prevent_close();
      }
    })
    .on_system_tray_event(|app, event| {
      let state = app.state::<AppState>();
      tray::handle_event(app, &state, event);
    })
    .setup(|app| {
      let state = app.state::<AppState>();
      let status = state
        .status()
        .map_err(|err| -> Box<dyn std::error::Error> { Box::new(err) })?;
      tray::rebuild_tray(&app.handle(), &status)
        .map_err(|err| -> Box<dyn std::error::Error> { Box::new(err) })?;
      Ok(())
    })
    .invoke_handler(tauri::generate_handler![
      get_status,
      toggle_config,
      set_allow_multiple,
      uncheck_all,
      set_profiles_dir
    ])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}

// audio mirror commands removed
