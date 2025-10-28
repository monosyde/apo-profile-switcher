type Dict = Record<string, string>;
const ru: Dict = { app_title:"APO Switcher", loading_label:"Загрузка", eq_title:"Конфигурации", eq_toggle_hint:"Переключайте пресеты из выбранной папки профилей APO.", choose_profiles_folder:"Выбрать папку профилей APO", not_set_profiles_folder:"Не выбрана — используется ./config-files", drop_txt_here:"Поместите .txt файлы в выбранную папку, чтобы они появились здесь.", refresh_list:"Обновить список", uncheck_all:"Снять все", active:"Активен", activate:"Активировать", multiple_allowed:"Несколько разрешено", single_selection:"Одиночный выбор" };
const en: Dict = { app_title:"APO Switcher", loading_label:"Loading", eq_title:"Configurations", eq_toggle_hint:"Toggle presets from the selected APO profiles folder.", choose_profiles_folder:"Choose APO profiles folder", not_set_profiles_folder:"Not set — using ./config-files", drop_txt_here:"Drop .txt files into selected folder to appear here.", refresh_list:"Refresh list", uncheck_all:"Uncheck all", active:"Active", activate:"Activate", multiple_allowed:"Multiple allowed", single_selection:"Single selection" };
const locales: Record<string, Dict> = { ru,en }; let current='ru';
export function setLocale(l:'ru'|'en'){ current=l; }
export function t(key:string){ return locales[current][key] ?? key; }

