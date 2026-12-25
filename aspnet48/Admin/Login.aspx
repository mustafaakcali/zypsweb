<%@ Page Language="C#" MasterPageFile="~/Site.master" AutoEventWireup="true" CodeFile="Login.aspx.cs" Inherits="AdminLoginPage" %>
<asp:Content ID="TitleC" ContentPlaceHolderID="TitleContent" runat="server">Yönetim Girişi — Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği</asp:Content>
<asp:Content ID="MainC" ContentPlaceHolderID="MainContent" runat="server">
    <section class="section">
        <div class="container">
            <div class="auth-box">
                <p class="kicker"><%= IsSetupMode ? "İlk Kurulum" : "Yönetim Paneli" %></p>
                <h1 class="font-display" style="font-size:24px;color:#0C2340;margin-bottom:8px;">
                    <%= IsSetupMode ? "İlk Yönetici Hesabını Oluşturun" : "Yönetim Girişi" %>
                </h1>
                <p style="margin:0 0 20px;font-size:13px;color:#64748B;">
                    <%= IsSetupMode
                        ? "Sistemde henüz yönetici tanımlı değil. Bu işlem yalnızca bir kez yapılabilir."
                        : "Randevular, mesajlar ve klinik ayarlarını yönetmek için giriş yapın." %>
                </p>

                <asp:HiddenField ID="hfCsrf" runat="server" />
                <asp:Label ID="lblNotice" runat="server" CssClass="notice error" Visible="false" />

                <div class="field">
                    <label>Yönetici E-posta Adresi</label>
                    <asp:TextBox ID="txtEmail" runat="server" CssClass="input" TextMode="Email" MaxLength="160" autocomplete="off" />
                </div>
                <div class="field">
                    <label>Şifre</label>
                    <asp:TextBox ID="txtPassword" runat="server" CssClass="input" TextMode="Password" MaxLength="128" autocomplete="new-password" />
                </div>
                <% if (IsSetupMode) { %>
                <div class="field">
                    <label>Şifre (Tekrar)</label>
                    <asp:TextBox ID="txtPasswordConfirm" runat="server" CssClass="input" TextMode="Password" MaxLength="128" autocomplete="new-password" />
                </div>
                <p style="margin:0 0 14px;font-size:12px;color:#64748B;">
                    En az 10 karakter; en az bir büyük harf, bir küçük harf ve bir rakam içermelidir.
                </p>
                <% } %>

                <asp:Button ID="btnSubmit" runat="server" CssClass="btn-primary" style="width:100%;" OnClick="btnSubmit_Click" />
                <p style="margin:16px 0 0;text-align:center;font-size:12px;">
                    <a class="text-link" href="<%= ResolveUrl("~/Default.aspx") %>">&larr; Ana sayfaya dön</a>
                </p>
            </div>
        </div>
    </section>
</asp:Content>
