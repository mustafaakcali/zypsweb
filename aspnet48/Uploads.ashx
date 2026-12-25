<%@ WebHandler Language="C#" Class="UploadsHandler" %>

using System;
using System.IO;
using System.Text.RegularExpressions;
using System.Web;

public class UploadsHandler : IHttpHandler
{
    private static readonly Regex SafeFilenameRegex =
        new Regex(@"^[a-f0-9-]{36}\.(jpg|png|webp)$", RegexOptions.IgnoreCase | RegexOptions.Compiled);

    public bool IsReusable
    {
        get { return true; }
    }

    public void ProcessRequest(HttpContext context)
    {
        string file = context.Request.QueryString["f"];
        if (string.IsNullOrEmpty(file) || !SafeFilenameRegex.IsMatch(file))
        {
            context.Response.StatusCode = 404;
            context.Response.End();
            return;
        }

        string uploadsRoot = ClinicStore.GetUploadsDirectory();
        string fullPath = SecurityHelper.ResolveSafeChildPath(uploadsRoot, file);
        if (string.IsNullOrEmpty(fullPath) || !File.Exists(fullPath))
        {
            context.Response.StatusCode = 404;
            context.Response.End();
            return;
        }

        string ext = Path.GetExtension(fullPath).ToLowerInvariant();
        string contentType = "image/jpeg";
        if (ext == ".png")
        {
            contentType = "image/png";
        }
        else if (ext == ".webp")
        {
            contentType = "image/webp";
        }

        context.Response.Clear();
        context.Response.ContentType = contentType;
        context.Response.Cache.SetCacheability(HttpCacheability.Public);
        context.Response.Cache.SetMaxAge(TimeSpan.FromDays(7));
        context.Response.AppendHeader("X-Content-Type-Options", "nosniff");
        context.Response.TransmitFile(fullPath);
    }
}
