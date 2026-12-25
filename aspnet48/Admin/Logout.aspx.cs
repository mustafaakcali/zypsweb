using System;
using System.Web;
using System.Web.Security;

public partial class AdminLogoutPage : System.Web.UI.Page
{
    protected void Page_Load(object sender, EventArgs e)
    {
        if (Request.IsAuthenticated && !string.IsNullOrEmpty(User.Identity.Name))
        {
            try
            {
                ClinicDatabase db = ClinicStore.Load();
                ClinicStore.AppendAuditLog(db, "CIKIS", User.Identity.Name, "Oturum kapatıldı.", SecurityHelper.GetClientIp());
                ClinicStore.Save(db);
            }
            catch
            {
                // Çıkış işlemi her koşulda tamamlanmalı
            }
        }

        FormsAuthentication.SignOut();
        Session.Clear();
        Session.Abandon();

        HttpCookie authCookie = new HttpCookie(FormsAuthentication.FormsCookieName, "");
        authCookie.Expires = DateTime.UtcNow.AddDays(-1);
        authCookie.HttpOnly = true;
        authCookie.SameSite = SameSiteMode.Strict;
        authCookie.Path = FormsAuthentication.FormsCookiePath;
        if (Request.IsSecureConnection) authCookie.Secure = true;
        Response.Cookies.Add(authCookie);

        Response.Cache.SetCacheability(HttpCacheability.NoCache);
        Response.Cache.SetNoStore();

        Response.Redirect("~/Admin/Login.aspx", false);
        Context.ApplicationInstance.CompleteRequest();
    }
}
