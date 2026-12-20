# Backend changelog

## Release 9.6.0

- Read the backend release history in HA-Dashboard 6.12.0 or later. The dashboard fetches it on demand over the existing authenticated connection.

Date: 20.12.2026

## Release 9.5.1

- Moved Daniel’s shelf lighting to button 2 on the bedside remote. Press once for dimmer light or twice for brighter light. Button 4 is now free.

Date: 01.12.2026

## Release 9.5.0

- Wall remotes now handle lighting presets consistently across the living room and bedrooms. Selecting the active level again turns it off.
- If a light is unavailable, the others still receive the requested settings.

Date: 30.11.2026

## Release 9.4.1

- A single press of the off button on Daniel’s bedside remote now turns off both the bed lamp and shelf light.

Date: 26.11.2026

## Release 9.4.0

- Added Daniel’s shelf light to the bedside remote. Button 4 selects 40% or 70% brightness, and holding it turns the light off.
- Moved whole-home lighting actions to button 3.

Date: 26.11.2026

## Release 9.3.0

- Added the backend version, startup time and synced entity count to service status.
- The Sendly balance refreshes at startup and daily at 04:00. If a refresh fails, the last successful balance remains available.

Date: 25.11.2026

## Release 9.2.4

- Fixed missing sensor alerts after startup or reconnection.
- Unchanged MQTT reports now count as activity for leak sensors and the front door deadbolt, reducing false alarms.

Date: 15.11.2026

## Release 9.2.3

- Low battery alerts now start at 30% or below and clear above 30%.
- Water filter reminders now start three days before the deadline instead of five.

Date: 09.11.2026

## Release 9.2.2

- Added icons, days remaining, battery percentages, report ages and offline reasons to notifications. Use dashboard 6.7.1 for the updated format.

Date: 24.10.2026

## Release 9.2.1

- DashNode monitoring now checks network reachability at startup and every two hours. Three missed pings raise an alert, and a successful ping clears it.

Date: 24.10.2026

## Release 9.2.0

- Added structured details for deadlines, sensors, SMS failures and 3D prints. Update the dashboard to 6.7.0 alongside this change.
- Unchanged details no longer trigger repeated notifications.

Date: 24.10.2026

## Release 9.1.1

- Detects when a radiator valve falls back to its internal sensor and resends external temperature readings every 30 minutes.

Date: 09.10.2026

## Release 9.1.0

- Added support for using room temperature sensors with the living room and bedroom radiator valves.

Date: 08.10.2026

## Release 9.0.1

- Corrected the server rack temperature sensor used to monitor DashNode.

Date: 29.09.2026

## Release 9.0.0

- Added Sendly SMS alerts for water leaks and the front door, plus a test message command.
- Set `SENDLY_API_KEY` and `SMS_RECIPIENTS` to enable delivery.

Date: 27.09.2026

## Release 8.1.0

- Added configurable time ranges for Do Not Disturb and the balcony circuit.

Date: 18.09.2026

## Release 8.0.1

- Switching lighting presets now clears the previous light effect.

Date: 17.09.2026

## Release 8.0.0

- The dashboard can now request the latest 100 log entries. Configure `LOG_DIR` to choose where daily log files are stored.

Date: 07.09.2026

## Release 7.0.2

- Improved printer progress updates to include layer information and the automatic shutdown setting.

Date: 06.09.2026

## Release 7.0.1

- Fixed living room lights staying off when their last brightness matched the selected preset.

Date: 05.09.2026

## Release 7.0.0

- Updated monitoring for newer Home Assistant and Zigbee2MQTT versions. Battery readings now come from dedicated sensors, and repeated reports count as activity.

Date: 05.09.2026

## Release 6.1.1

- Fixed Docker builds that could fail when installing dependencies with Yarn.

Date: 05.09.2026

## Release 6.1.0

- Added alerts for devices that stop reporting and clarified printer shutdown notifications.
- Removed the dashboard command for enabling and disabling individual services.

Date: 05.09.2026

## Release 6.0.1

- Fixed Home Assistant service calls during initial synchronization.

Date: 04.09.2026

## Release 6.0.0

- The backend now handles Home Assistant requests and subscriptions for the dashboard. Upgrade the dashboard to 5.0.0 and set `DASHBOARD_ACCESS_TOKEN` before starting the backend.
- Keep the Home Assistant access token on the backend.

Date: 03.09.2026

## Release 5.1.2

- Adjusted low battery and weak signal thresholds used by device monitoring.

Date: 19.07.2026

## Release 5.1.1

- Fixed stale print notifications that remained visible after the printer lost power.

Date: 01.01.2026

## Release 5.1.0

- Added lighting automation for Ania’s room.

Date: 07.08.2025

## Release 5.0.1

- Prevented automatic shutdown from immediately turning off the printer when the backend restarts.

Date: 21.06.2025

## Release 5.0.0

- Startup now waits for required Home Assistant entities to become available. Configure the list with `HA_REQUIRED_ENTITIES`.

Date: 11.05.2025

## Release 4.2.3

- Printer notifications now show “Preparing to print” until layer counts become available.

Date: 07.05.2025

## Release 4.2.2

- Restored the notification when a 3D print finishes.

Date: 05.05.2025

## Release 4.2.1

- Fixed printer monitoring failing to start with the backend.

Date: 05.05.2025

## Release 4.2.0

- Added live 3D print status and notifications for paused and failed prints.

Date: 05.05.2025

## Release 4.1.0

- Added notifications when a monitored device uses its camera or microphone, even during Do Not Disturb.

Date: 16.04.2025

## Release 4.0.2

- Restored remote actions and kitchen light readings after a Home Assistant upgrade.
- Updated washing machine and printer monitoring.

Date: 09.04.2025

## Release 4.0.1

- Updated balcony automation and power monitoring for the new circuit.

Date: 23.11.2024

## Release 4.0.0

- Added Tuya remote support and bedside lighting controls for Daniel’s room, including a whole-home lighting action.

Date: 07.10.2024

## Release 3.6.1

- The automatic shutdown option now resets when the 3D printer turns off.

Date: 08.09.2024

## Release 3.6.0

- Added print completion alerts and an option to switch off the 3D printer after a print finishes.

Date: 06.09.2024

## Release 3.5.1

- Added the 3D printer to energy monitoring.

Date: 30.08.2024

## Release 3.5.0

- Added energy monitoring for appliances and a notification when kitchen lights are in manual mode.

Date: 19.08.2024

## Release 3.4.1

- Added reminders to clean the coffee machine.

Date: 12.07.2024

## Release 3.4.0

- Added leak monitoring for the washing machine.

Date: 04.07.2024

## Release 3.3.3

- Fixed a crash when Home Assistant removes an entity and sends an empty state.

Date: 30.05.2024

## Release 3.3.2

- Added reminders for car insurance renewal and vehicle inspection.

Date: 04.05.2024

## Release 3.3.1

- Lowered the kitchen’s night lighting threshold to 10 lux.

Date: 21.04.2024

## Release 3.3.0

- Kitchen lighting now uses separate thresholds for light and darkness to avoid repeated switching near a single threshold.

Date: 24.03.2024

## Release 3.2.1

- Added cabinet lights to the living room controls.

Date: 19.03.2024

## Release 3.2.0

- New notifications appear first, including a startup notice when the backend restarts.
- Added controls for battery and device diagnostic alerts.

Date: 17.02.2024

## Release 3.1.0

- Added weak signal notifications for monitored devices.

Date: 04.02.2024

## Release 3.0.3

- Configured leak sensors now join device monitoring automatically.

Date: 31.01.2024

## Release 3.0.2

- Device monitoring now distinguishes weak signals from offline devices.

Date: 31.01.2024

## Release 3.0.1

- Added the water filter leak sensor to device monitoring.

Date: 29.01.2024

## Release 3.0.0

- Added water leak alerts and monitoring for battery levels and device availability.

Date: 29.01.2024

## Release 2.7.0

- Combined maintenance reminders into deadline alerts and added a sound alert when the front door stays open too long.

Date: 25.01.2024

## Release 2.6.0

- Added a reminder to secure the front door with the deadbolt.

Date: 17.01.2024

## Release 2.5.5

- Improved switching between the rear section and full ceiling lighting in the living room.

Date: 15.01.2024

## Release 2.5.4

- Fixed living room lights failing to turn off when the active brightness was selected again.
- Renamed `WEATHER_LAT` and `WEATHER_LON` to `LOCATION_LAT` and `LOCATION_LON` and added startup configuration checks.

Date: 12.01.2024

## Release 2.5.3

- Kitchen lights now react when the room becomes dark, avoiding repeated triggers while it stays dark.

Date: 07.01.2024

## Release 2.5.2

- Lowered the kitchen lighting threshold from 60 to 40 lux.

Date: 07.01.2024

## Release 2.5.1

- Set `AQI_STATION` to select the air quality station by ID.
- Water filter reminders now refresh when the inspection date changes.

Date: 05.01.2024

## Release 2.5.0

- Added water filter inspection reminders. Manually triggered notifications can now always be dismissed.

Date: 04.01.2024

## Release 2.4.0

- Added automatic kitchen lighting based on motion and ambient light.

Date: 02.01.2024

## Release 2.3.2

- Living room lights can now change together in a single Home Assistant request.

Date: 31.12.2023

## Release 2.3.1

- Aqara Opple actions can now be triggered from the dashboard as well as physical remotes.

Date: 18.12.2023

## Release 2.3.0

- Migrated the existing backend to this repository with weather data, notifications, reminders and lighting automation for the living room and balcony.

Date: 18.12.2023
