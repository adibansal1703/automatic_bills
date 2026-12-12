Set WshShell = CreateObject("WScript.Shell")
WshShell.Run chr(34) & Replace(WScript.ScriptFullName, "Launch-JewelBilling-Silent.vbs", "Launch-JewelBilling.bat") & chr(34), 0
Set WshShell = Nothing
