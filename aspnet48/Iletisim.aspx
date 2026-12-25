<%@ Page Language="C#" MasterPageFile="~/Site.master" AutoEventWireup="true" CodeFile="Iletisim.aspx.cs" Inherits="IletisimPage" %>
<asp:Content ID="TitleC" ContentPlaceHolderID="TitleContent" runat="server"><%= T("contact_heading") %> — <%= ClinicNameEncoded %></asp:Content>
<asp:Content ID="MainC" ContentPlaceHolderID="MainContent" runat="server">
    <section class="section section-white">
        <div class="container contact-grid">
            <div>
                <p class="kicker"><%= T("contact_kicker") %></p>
                <h1 class="section-title font-display" style="font-size:38px;"><%= T("contact_heading") %></h1>

                <div style="margin-top:24px;">
                    <p style="margin:0 0 4px;font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;"><%= T("contact_address") %></p>
                    <p style="margin:0;font-size:15px;color:#0C2340;font-weight:600;"><%= AddressEncoded %></p>
                </div>

                <div style="margin-top:18px;">
                    <p style="margin:0 0 4px;font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;"><%= T("contact_phone") %></p>
                    <p style="margin:0;font-size:15px;color:#0C2340;font-weight:600;" dir="ltr">
                        <a href="tel:<%= PhoneDigits %>"><%= PhoneEncoded %></a>
                    </p>
                </div>

                <div style="margin-top:18px;">
                    <p style="margin:0 0 4px;font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;"><%= T("contact_email") %></p>
                    <p style="margin:0;font-size:15px;color:#0C2340;font-weight:600;" dir="ltr">
                        <a href="mailto:<%= EmailEncoded %>"><%= EmailEncoded %></a>
                    </p>
                </div>

                <div class="hours-box">
                    <p style="margin:0 0 10px;font-size:14px;font-weight:700;color:#0C2340;"><%= T("contact_hours") %></p>
                    <div class="hours-row">
                        <span><%= T("contact_weekdays_full") %></span>
                        <strong dir="ltr"><%= HoursWeekdaysEncoded %></strong>
                    </div>
                    <div class="hours-row">
                        <span><%= T("contact_sat_full") %></span>
                        <strong dir="ltr"><%= HoursSaturdayEncoded %></strong>
                    </div>
                    <div class="hours-row">
                        <span><%= T("contact_sun_full") %></span>
                        <strong><%= HoursSundayEncoded %></strong>
                    </div>
                </div>

                <a class="btn-dark" href="<%= WhatsappHref %>" target="_blank" rel="noopener noreferrer">
                    <%= T("contact_wa") %>
                </a>
            </div>

            <div class="panel-card">
                <h2 class="font-display" style="font-size:22px;color:#0C2340;margin-bottom:18px;"><%= T("contact_form_title") %></h2>
                <asp:HiddenField ID="hfCsrf" runat="server" />
                <asp:Label ID="lblContactNotice" runat="server" CssClass="notice" Visible="false" />

                <div class="form-grid-2">
                    <div class="field">
                        <label>Adınız Soyadınız</label>
                        <asp:TextBox ID="txtName" runat="server" CssClass="input" MaxLength="120" />
                    </div>
                    <div class="field">
                        <label>Telefon</label>
                        <asp:TextBox ID="txtPhone" runat="server" CssClass="input" MaxLength="30" />
                    </div>
                </div>
                <div class="form-grid-2">
                    <div class="field">
                        <label>E-posta</label>
                        <asp:TextBox ID="txtEmail" runat="server" CssClass="input" TextMode="Email" MaxLength="160" />
                    </div>
                    <div class="field">
                        <label>Konu</label>
                        <asp:TextBox ID="txtSubject" runat="server" CssClass="input" MaxLength="160" />
                    </div>
                </div>
                <div class="field">
                    <label>Mesajınız</label>
                    <asp:TextBox ID="txtMessage" runat="server" CssClass="textarea" TextMode="MultiLine" Rows="5" MaxLength="1500" />
                </div>
                <asp:Button ID="btnSend" runat="server" CssClass="btn-primary" OnClick="btnSend_Click" />
            </div>
        </div>
    </section>
</asp:Content>
