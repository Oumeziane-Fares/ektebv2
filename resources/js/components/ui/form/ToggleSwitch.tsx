import Switch from "./switch/Switch";

interface ToggleSwitchProps {
  label?: string;
  defaultChecked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  color?: "blue" | "gray";
}

export default function ToggleSwitch({
  label = "Toggle",
  defaultChecked = false,
  disabled = false,
  onChange,
  color = "blue"
}: ToggleSwitchProps) {
  const handleSwitchChange = (checked: boolean) => {
    if (onChange) {
      onChange(checked);
    }
  };
  
  return (
    <Switch
      label={label}
      defaultChecked={defaultChecked}
      disabled={disabled}
      onChange={handleSwitchChange}
      color={color}
    />
  );
}