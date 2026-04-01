import React from "react";
import { Image } from "react-native";
import { useDimensions } from "../../hooks/use-dimentions";
import { useSettings } from "../../context/settings-context";

export default function Icon({ name = "edit", size = 8.5, style = {}, color }) {
  const { isDark } = useSettings();
  if (name === "logo" && isDark) name = "logo_dark";
  const { vw } = useDimensions();
  const iconSource = icons[name] ? icons[name] : icons.edit;
  return <Image source={iconSource} style={{ width: size * vw, height: size * vw, tintColor: color, ...style }} />;
}

const icons = {
  arrow_down: require("../../../assets/icons/arrow_down.png"),
  arrow_left: require("../../../assets/icons/arrow_left.png"),
  arrow_right: require("../../../assets/icons/arrow_right.png"),
  check_circle: require("../../../assets/icons/check_circle.png"),
  close: require("../../../assets/icons/close.png"),
  delete: require("../../../assets/icons/delete.png"),
  words: require("../../../assets/icons/dictionary.png"),
  docs: require("../../../assets/icons/docs.png"),
  edit: require("../../../assets/icons/edit.png"),
  event_repeat: require("../../../assets/icons/event_repeat.png"),
  format_size: require("../../../assets/icons/format_size.png"),
  home: require("../../../assets/icons/home.png"),
  lightbulb: require("../../../assets/icons/lightbulb.png"),
  list_alt_add: require("../../../assets/icons/list_alt_add.png"),
  lists: require("../../../assets/icons/lists.png"),
  logo: require("../../../assets/icons/Logo.png"),
  logo_dark: require("../../../assets/icons/logo_dark.png"),
  logout: require("../../../assets/icons/logout.png"),
  mode_light: require("../../../assets/icons/mode_light.png"),
  mode_night: require("../../../assets/icons/mode_night.png"),
  notifications_active: require("../../../assets/icons/notifications_active.png"),
  open_book: require("../../../assets/icons/open_book.png"),
  palette: require("../../../assets/icons/palette.png"),
  person_alert: require("../../../assets/icons/person_alert.png"),
  play_circle: require("../../../assets/icons/play_circle.png"),
  plus_circle: require("../../../assets/icons/plus_circle.png"),
  plus: require("../../../assets/icons/plus.png"),
  replay: require("../../../assets/icons/replay.png"),
  search: require("../../../assets/icons/search.png"),
  settings: require("../../../assets/icons/settings.png"),
  swap_horiz: require("../../../assets/icons/swap_horiz.png"),
  task_alt: require("../../../assets/icons/task_alt.png"),
  translate: require("../../../assets/icons/translate.png"),
};
