using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;

namespace PUTimetable
{
    static class Program
    {
        [STAThread]
        static void Main()
        {
            try
            {
                string targetUrl = "https://pu-timetable.vercel.app";
                
                // Edge path
                string edgePath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe");
                if (!File.Exists(edgePath))
                {
                    edgePath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe");
                }

                // Chrome path
                string chromePath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Google\Chrome\Application\chrome.exe");
                if (!File.Exists(chromePath))
                {
                    chromePath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Google\Chrome\Application\chrome.exe");
                }

                // User data dir for isolated window state and cache
                string localData = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "PUTimetableApp");

                string browserExe = null;
                if (File.Exists(edgePath))
                {
                    browserExe = edgePath;
                }
                else if (File.Exists(chromePath))
                {
                    browserExe = chromePath;
                }

                if (browserExe != null)
                {
                    ProcessStartInfo psi = new ProcessStartInfo();
                    psi.FileName = browserExe;
                    psi.Arguments = string.Format("--app=\"{0}\" --user-data-dir=\"{1}\" --window-size=480,940", targetUrl, localData);
                    psi.UseShellExecute = false;
                    Process.Start(psi);
                }
                else
                {
                    Process.Start(targetUrl);
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show("Could not launch PU Timetable: " + ex.Message, "PU Timetable", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }
    }
}
