<%@ Page Language="C#" MasterPageFile="~/Site.master" AutoEventWireup="true" CodeFile="Panel.aspx.cs" Inherits="AdminPanelPage" %>
<asp:Content ID="TitleC" ContentPlaceHolderID="TitleContent" runat="server">Yönetim Paneli — Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği</asp:Content>
<asp:Content ID="MainC" ContentPlaceHolderID="MainContent" runat="server">
    <section class="section" style="padding:36px 0 64px;">
        <div class="container-wide">
            <asp:HiddenField ID="hfCsrf" runat="server" />
            <asp:HiddenField ID="hfActiveTab" runat="server" Value="appointments" />
            <asp:HiddenField ID="hfEditingDoctorId" runat="server" Value="" />
            <asp:HiddenField ID="hfEditingDoctorPhoto" runat="server" Value="" />
            <asp:HiddenField ID="hfEditingTreatmentId" runat="server" Value="" />

            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
                <div>
                    <p class="kicker" style="margin-bottom:2px;"><%= IsAdmin ? "Yönetici" : "Kullanıcı" %></p>
                    <h1 class="font-display" style="font-size:26px;color:#0C2340;">Yönetim Paneli</h1>
                    <p style="margin:2px 0 0;font-size:13px;color:#64748B;"><%= SecurityHelper.Encode(CurrentUserEmail) %></p>
                </div>
                <div style="display:flex;gap:10px;">
                    <a class="btn-outline" href="<%= ResolveUrl("~/Default.aspx") %>">Siteyi Görüntüle</a>
                    <a class="btn-danger" style="display:inline-flex;align-items:center;height:38px;padding:0 16px;" href="<%= ResolveUrl("~/Admin/Logout.aspx") %>">Çıkış Yap</a>
                </div>
            </div>

            <asp:Label ID="lblNotice" runat="server" CssClass="notice" Visible="false" />

            <nav class="admin-tabs" aria-label="Panel sekmeleri">
                <asp:Button ID="tabAppointments" runat="server" Text="Randevular" CommandArgument="appointments" OnClick="SwitchTab_Click" />
                <asp:Button ID="tabMessages" runat="server" Text="Mesajlar" CommandArgument="messages" OnClick="SwitchTab_Click" />
                <% if (IsAdmin) { %>
                <asp:Button ID="tabSlides" runat="server" Text="Ana Ekran (4 Fotoğraf)" CommandArgument="slides" OnClick="SwitchTab_Click" />
                <asp:Button ID="tabSettings" runat="server" Text="Kurumsal & İletişim" CommandArgument="settings" OnClick="SwitchTab_Click" />
                <asp:Button ID="tabDoctors" runat="server" Text="Hekimlerimiz" CommandArgument="doctors" OnClick="SwitchTab_Click" />
                <asp:Button ID="tabTreatments" runat="server" Text="Uygulamalar" CommandArgument="treatments" OnClick="SwitchTab_Click" />
                <asp:Button ID="tabUsers" runat="server" Text="Kullanıcılar" CommandArgument="users" OnClick="SwitchTab_Click" />
                <asp:Button ID="tabSecurity" runat="server" Text="Güvenlik" CommandArgument="security" OnClick="SwitchTab_Click" />
                <% } %>
            </nav>

            <!-- RANDEVULAR -->
            <asp:Panel ID="pnlAppointments" runat="server" CssClass="panel-card">
                <h2 class="font-display" style="font-size:20px;color:#0C2340;margin-bottom:16px;">Online Randevular</h2>
                <div class="table-wrap">
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>Kod</th>
                                <th>Hasta</th>
                                <th>Telefon</th>
                                <th>Hekim</th>
                                <th>Tarih / Saat</th>
                                <th>Durum</th>
                                <th>İşlem</th>
                            </tr>
                        </thead>
                        <tbody>
                            <asp:Repeater ID="rptAppointments" runat="server" OnItemCommand="rptAppointments_ItemCommand">
                                <ItemTemplate>
                                    <tr>
                                        <td><strong><%# SecurityHelper.Encode(Eval("referenceCode")) %></strong></td>
                                        <td><%# SecurityHelper.Encode(Eval("patientName")) %><div style="font-size:12px;color:#64748B;"><%# SecurityHelper.Encode(Eval("notes")) %></div></td>
                                        <td dir="ltr"><%# SecurityHelper.Encode(Eval("phone")) %></td>
                                        <td><%# SecurityHelper.Encode(Eval("doctorName")) %></td>
                                        <td dir="ltr"><%# SecurityHelper.Encode(Eval("preferredDate")) %> · <%# SecurityHelper.Encode(Eval("preferredTime")) %></td>
                                        <td><strong><%# SecurityHelper.Encode(Eval("status")) %></strong></td>
                                        <td style="white-space:nowrap;">
                                            <asp:LinkButton runat="server" CssClass="btn-edit" style="display:inline-flex;align-items:center;" CommandName="Confirm" CommandArgument='<%# Eval("id") %>'>Onayla</asp:LinkButton>
                                            <asp:LinkButton runat="server" CssClass="btn-outline" style="height:34px;padding:0 10px;font-size:12px;" CommandName="Complete" CommandArgument='<%# Eval("id") %>'>Tamamla</asp:LinkButton>
                                            <asp:LinkButton runat="server" CssClass="btn-danger" style="display:inline-flex;align-items:center;" CommandName="Cancel" CommandArgument='<%# Eval("id") %>'>İptal</asp:LinkButton>
                                        </td>
                                    </tr>
                                </ItemTemplate>
                            </asp:Repeater>
                        </tbody>
                    </table>
                </div>
                <asp:Label ID="lblNoAppointments" runat="server" Visible="false" style="display:block;padding:24px 0;color:#64748B;font-size:14px;">Henüz randevu kaydı bulunmuyor.</asp:Label>
            </asp:Panel>

            <!-- MESAJLAR -->
            <asp:Panel ID="pnlMessages" runat="server" CssClass="panel-card" Visible="false">
                <h2 class="font-display" style="font-size:20px;color:#0C2340;margin-bottom:16px;">İletişim Mesajları</h2>
                <asp:Repeater ID="rptMessages" runat="server" OnItemCommand="rptMessages_ItemCommand">
                    <ItemTemplate>
                        <div class="row-item" style="align-items:flex-start;">
                            <div style="flex:1;min-width:240px;">
                                <div style="font-weight:700;color:#0C2340;"><%# SecurityHelper.Encode(Eval("name")) %> — <%# SecurityHelper.Encode(Eval("subject")) %></div>
                                <div style="font-size:12px;color:#64748B;margin:2px 0 8px;" dir="ltr"><%# SecurityHelper.Encode(Eval("email")) %> · <%# SecurityHelper.Encode(Eval("phone")) %></div>
                                <div style="font-size:14px;color:#334155;"><%# SecurityHelper.Encode(Eval("message")) %></div>
                            </div>
                            <asp:LinkButton runat="server" CssClass="btn-danger" style="display:inline-flex;align-items:center;" CommandName="DeleteMsg" CommandArgument='<%# Eval("id") %>'>Sil</asp:LinkButton>
                        </div>
                    </ItemTemplate>
                </asp:Repeater>
                <asp:Label ID="lblNoMessages" runat="server" Visible="false" style="display:block;padding:24px 0;color:#64748B;font-size:14px;">Henüz mesaj bulunmuyor.</asp:Label>
            </asp:Panel>

            <!-- ANA EKRAN SLIDER (ADMIN) -->
            <asp:Panel ID="pnlSlides" runat="server" CssClass="panel-card" Visible="false">
                <h2 class="font-display" style="font-size:20px;color:#0C2340;margin-bottom:6px;">Ana Ekran Slaytları (4 Fotoğraf)</h2>
                <p style="margin:0 0 16px;font-size:13px;color:#64748B;">Fotoğraf veya metin değiştirdiğiniz slaytın altında Güncelle ve İptal butonları görünür.</p>
                <asp:Repeater ID="rptSlides" runat="server" OnItemCommand="rptSlides_ItemCommand">
                    <ItemTemplate>
                        <div class="sub-form slide-editor-card" style="margin-top:0;margin-bottom:16px;">
                            <asp:HiddenField ID="hfSlideId" runat="server" Value='<%# Eval("id") %>' />
                            <div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap;">
                                <img src='<%# ResolveImageUrl(Eval("imageUrl")) %>' alt="" style="width:140px;height:86px;object-fit:cover;border-radius:8px;border:1px solid #E2E8F0;" />
                                <div style="flex:1;min-width:260px;">
                                    <div class="form-grid-2">
                                        <div class="field"><label>Üst Etiket</label><asp:TextBox ID="txtSlideKicker" runat="server" CssClass="input slide-watch" Text='<%# Eval("kicker") %>' MaxLength="80" /></div>
                                        <div class="field"><label>Buton Metni</label><asp:TextBox ID="txtSlideCta" runat="server" CssClass="input slide-watch" Text='<%# Eval("ctaLabel") %>' MaxLength="60" /></div>
                                    </div>
                                    <div class="field"><label>Başlık</label><asp:TextBox ID="txtSlideTitle" runat="server" CssClass="input slide-watch" Text='<%# Eval("title") %>' MaxLength="140" /></div>
                                    <div class="field"><label>Alt Metin</label><asp:TextBox ID="txtSlideSubtitle" runat="server" CssClass="input slide-watch" Text='<%# Eval("subtitle") %>' MaxLength="400" /></div>
                                    <div class="field"><label>Yeni Fotoğraf Yükle (JPG/PNG/WebP, max 2 MB)</label><asp:FileUpload ID="fuSlideImage" runat="server" CssClass="input slide-watch" style="padding-top:8px;" /></div>
                                    <asp:HiddenField ID="hfSlideImageUrl" runat="server" Value='<%# Eval("imageUrl") %>' />
                                </div>
                            </div>
                            <div class="slide-actions" style="display:none;justify-content:flex-end;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid #E2E8F0;">
                                <asp:LinkButton runat="server" CssClass="btn-outline" style="height:36px;padding:0 14px;" CommandName="CancelSlide" CommandArgument='<%# Eval("id") %>' CausesValidation="false">İptal</asp:LinkButton>
                                <asp:LinkButton runat="server" CssClass="btn-primary" style="height:36px;padding:0 18px;font-size:13px;" CommandName="UpdateSlide" CommandArgument='<%# Eval("id") %>'>Güncelle</asp:LinkButton>
                            </div>
                        </div>
                    </ItemTemplate>
                </asp:Repeater>
                <script type="text/javascript">
                    (function () {
                        var cards = document.querySelectorAll('.slide-editor-card');
                        for (var i = 0; i < cards.length; i++) {
                            (function (card) {
                                var inputs = card.querySelectorAll('.slide-watch');
                                var actions = card.querySelector('.slide-actions');
                                if (!actions) return;
                                var initials = [];
                                for (var j = 0; j < inputs.length; j++) {
                                    initials.push(inputs[j].type === 'file' ? '' : inputs[j].value);
                                }
                                function checkDirty() {
                                    var dirty = false;
                                    for (var k = 0; k < inputs.length; k++) {
                                        if (inputs[k].type === 'file') {
                                            if (inputs[k].value) dirty = true;
                                        } else if (inputs[k].value !== initials[k]) {
                                            dirty = true;
                                        }
                                    }
                                    actions.style.display = dirty ? 'flex' : 'none';
                                    card.style.borderColor = dirty ? 'rgba(11,99,182,0.55)' : '#E2E8F0';
                                    card.style.background = dirty ? '#F2F7FC' : '#F8FAFC';
                                }
                                for (var m = 0; m < inputs.length; m++) {
                                    inputs[m].addEventListener('input', checkDirty);
                                    inputs[m].addEventListener('change', checkDirty);
                                }
                            })(cards[i]);
                        }
                    })();
                </script>
            </asp:Panel>

            <!-- KURUMSAL & İLETİŞİM (ADMIN) -->
            <asp:Panel ID="pnlSettings" runat="server" CssClass="panel-card" Visible="false">
                <h2 class="font-display" style="font-size:20px;color:#0C2340;margin-bottom:16px;">Kurumsal ve İletişim Ayarları</h2>
                <div class="form-grid-2">
                    <div class="field"><label>Klinik Adı</label><asp:TextBox ID="txtClinicName" runat="server" CssClass="input" MaxLength="140" /></div>
                    <div class="field"><label>Telefon</label><asp:TextBox ID="txtClinicPhone" runat="server" CssClass="input" MaxLength="40" /></div>
                    <div class="field"><label>E-posta</label><asp:TextBox ID="txtClinicEmail" runat="server" CssClass="input" TextMode="Email" MaxLength="160" /></div>
                    <div class="field"><label>WhatsApp Numarası (sadece rakam)</label><asp:TextBox ID="txtWhatsappNumber" runat="server" CssClass="input" MaxLength="20" /></div>
                </div>
                <div class="field"><label>Adres</label><asp:TextBox ID="txtClinicAddress" runat="server" CssClass="input" MaxLength="300" /></div>
                <div class="field"><label>WhatsApp Karşılama Mesajı</label><asp:TextBox ID="txtWhatsappGreeting" runat="server" CssClass="input" MaxLength="300" /></div>
                <div class="form-grid-3">
                    <div class="field"><label>Pazartesi – Cuma</label><asp:TextBox ID="txtHoursWeekdays" runat="server" CssClass="input" MaxLength="40" /></div>
                    <div class="field"><label>Cumartesi</label><asp:TextBox ID="txtHoursSat" runat="server" CssClass="input" MaxLength="40" /></div>
                    <div class="field"><label>Pazar</label><asp:TextBox ID="txtHoursSun" runat="server" CssClass="input" MaxLength="40" /></div>
                </div>
                <div class="field"><label>Kurumsal Başlık</label><asp:TextBox ID="txtAboutHeadline" runat="server" CssClass="input" MaxLength="200" /></div>
                <div class="field"><label>Klinik Hikayesi</label><asp:TextBox ID="txtAboutStory" runat="server" CssClass="textarea" TextMode="MultiLine" Rows="3" MaxLength="2000" /></div>
                <div class="form-grid-2">
                    <div class="field"><label>Misyon</label><asp:TextBox ID="txtMission" runat="server" CssClass="textarea" TextMode="MultiLine" Rows="3" MaxLength="800" /></div>
                    <div class="field"><label>Vizyon</label><asp:TextBox ID="txtVision" runat="server" CssClass="textarea" TextMode="MultiLine" Rows="3" MaxLength="800" /></div>
                </div>
                <div class="field"><label>Sterilizasyon Notu</label><asp:TextBox ID="txtSterilization" runat="server" CssClass="textarea" TextMode="MultiLine" Rows="2" MaxLength="800" /></div>
                <asp:Button ID="btnSaveSettings" runat="server" Text="Ayarları Kaydet" CssClass="btn-primary" OnClick="btnSaveSettings_Click" />
            </asp:Panel>

            <!-- HEKİMLERİMİZ (ADMIN) -->
            <asp:Panel ID="pnlDoctors" runat="server" CssClass="panel-card" Visible="false">
                <h2 class="font-display" style="font-size:20px;color:#0C2340;margin-bottom:12px;">Hekimlerimiz</h2>
                <asp:Repeater ID="rptDoctors" runat="server" OnItemCommand="rptDoctors_ItemCommand">
                    <ItemTemplate>
                        <div class='<%# Convert.ToString(Eval("id")) == hfEditingDoctorId.Value ? "row-item editing" : "row-item" %>'>
                            <div style="display:flex;align-items:center;gap:14px;">
                                <%# RenderDoctorThumb(Eval("photoUrl"), Eval("name")) %>
                                <div>
                                    <div style="font-weight:700;color:#0C2340;"><%# SecurityHelper.Encode(Eval("name")) %></div>
                                    <div style="font-size:12px;color:#64748B;"><%# SecurityHelper.Encode(Eval("title")) %></div>
                                </div>
                            </div>
                            <div style="display:flex;gap:8px;">
                                <asp:LinkButton runat="server" CssClass="btn-edit" style="display:inline-flex;align-items:center;" CommandName="EditDoc" CommandArgument='<%# Eval("id") %>'>Düzenle</asp:LinkButton>
                                <asp:LinkButton runat="server" CssClass="btn-danger" style="display:inline-flex;align-items:center;" CommandName="DeleteDoc" CommandArgument='<%# Eval("id") %>'>Sil</asp:LinkButton>
                            </div>
                        </div>
                    </ItemTemplate>
                </asp:Repeater>

                <div class="sub-form">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
                        <h3 class="font-display" style="font-size:16px;color:#0C2340;">
                            <%= string.IsNullOrEmpty(hfEditingDoctorId.Value) ? "Yeni Hekim Ekle" : "Hekim Bilgilerini Düzenle" %>
                        </h3>
                        <asp:LinkButton ID="btnCancelEditDoc" runat="server" CssClass="btn-outline" style="height:32px;font-size:12px;" Visible="false" OnClick="btnCancelEditDoc_Click">İptal</asp:LinkButton>
                    </div>
                    <div class="form-grid-2">
                        <div class="field"><label>Ad Soyad</label><asp:TextBox ID="txtDocName" runat="server" CssClass="input" MaxLength="120" /></div>
                        <div class="field"><label>Unvan</label><asp:TextBox ID="txtDocTitle" runat="server" CssClass="input" MaxLength="80" /></div>
                    </div>
                    <div class="field"><label>Kısa Biyografi</label><asp:TextBox ID="txtDocBio" runat="server" CssClass="textarea" TextMode="MultiLine" Rows="3" MaxLength="1000" /></div>
                    <div class="field">
                        <label>Fotoğraf Yükle (JPG/PNG/WebP, max 2 MB)</label>
                        <asp:FileUpload ID="fuDocPhoto" runat="server" CssClass="input" style="padding-top:8px;" />
                    </div>
                    <asp:Button ID="btnSaveDoctor" runat="server" CssClass="btn-dark" OnClick="btnSaveDoctor_Click" />
                </div>
            </asp:Panel>

            <!-- UYGULAMALAR (ADMIN) -->
            <asp:Panel ID="pnlTreatments" runat="server" CssClass="panel-card" Visible="false">
                <h2 class="font-display" style="font-size:20px;color:#0C2340;margin-bottom:12px;">Uygulamalar</h2>
                <asp:Repeater ID="rptTreatments" runat="server" OnItemCommand="rptTreatments_ItemCommand">
                    <ItemTemplate>
                        <div class='<%# Convert.ToString(Eval("id")) == hfEditingTreatmentId.Value ? "row-item editing" : "row-item" %>'>
                            <div>
                                <div style="font-weight:700;color:#0C2340;"><%# SecurityHelper.Encode(Eval("title")) %></div>
                                <div style="font-size:12px;color:#64748B;"><%# SecurityHelper.Encode(Eval("category")) %></div>
                            </div>
                            <div style="display:flex;gap:8px;">
                                <asp:LinkButton runat="server" CssClass="btn-edit" style="display:inline-flex;align-items:center;" CommandName="EditTr" CommandArgument='<%# Eval("id") %>'>Düzenle</asp:LinkButton>
                                <asp:LinkButton runat="server" CssClass="btn-danger" style="display:inline-flex;align-items:center;" CommandName="DeleteTr" CommandArgument='<%# Eval("id") %>'>Sil</asp:LinkButton>
                            </div>
                        </div>
                    </ItemTemplate>
                </asp:Repeater>

                <div class="sub-form">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
                        <h3 class="font-display" style="font-size:16px;color:#0C2340;">
                            <%= string.IsNullOrEmpty(hfEditingTreatmentId.Value) ? "Yeni Uygulama Ekle" : "Uygulamayı Düzenle" %>
                        </h3>
                        <asp:LinkButton ID="btnCancelEditTr" runat="server" CssClass="btn-outline" style="height:32px;font-size:12px;" Visible="false" OnClick="btnCancelEditTr_Click">İptal</asp:LinkButton>
                    </div>
                    <div class="form-grid-2">
                        <div class="field"><label>Başlık</label><asp:TextBox ID="txtTrTitle" runat="server" CssClass="input" MaxLength="140" /></div>
                        <div class="field"><label>Kategori</label><asp:TextBox ID="txtTrCategory" runat="server" CssClass="input" MaxLength="60" Text="Estetik" /></div>
                    </div>
                    <div class="field"><label>Kısa Açıklama</label><asp:TextBox ID="txtTrShort" runat="server" CssClass="input" MaxLength="300" /></div>
                    <div class="field"><label>Detay</label><asp:TextBox ID="txtTrDetails" runat="server" CssClass="textarea" TextMode="MultiLine" Rows="2" MaxLength="1200" /></div>
                    <asp:Button ID="btnSaveTreatment" runat="server" CssClass="btn-dark" OnClick="btnSaveTreatment_Click" />
                </div>
            </asp:Panel>

            <!-- KULLANICILAR (ADMIN) -->
            <asp:Panel ID="pnlUsers" runat="server" CssClass="panel-card" Visible="false">
                <h2 class="font-display" style="font-size:20px;color:#0C2340;margin-bottom:6px;">Panel Kullanıcıları</h2>
                <p style="margin:0 0 18px;font-size:13px;color:#64748B;">Kullanıcı yetkisinde giriş yapan kişiler yalnızca Randevular ve Mesajlar bölümlerini görebilir.</p>

                <div class="row-item">
                    <div>
                        <div style="font-weight:700;color:#0C2340;"><%= SecurityHelper.Encode(PrimaryAdminEmail) %></div>
                        <div style="font-size:12px;color:#0B63B6;font-weight:600;">Ana Yönetici</div>
                    </div>
                </div>

                <asp:Repeater ID="rptUsers" runat="server" OnItemCommand="rptUsers_ItemCommand">
                    <ItemTemplate>
                        <div class="row-item">
                            <div>
                                <div style="font-weight:700;color:#0C2340;"><%# SecurityHelper.Encode(Eval("name")) %></div>
                                <div style="font-size:12px;color:#64748B;" dir="ltr"><%# SecurityHelper.Encode(Eval("email")) %> · <%# Convert.ToString(Eval("role")) == "admin" ? "Yönetici" : "Kullanıcı (Sadece Randevular & Mesajlar)" %></div>
                            </div>
                            <div style="display:flex;gap:8px;flex-wrap:wrap;">
                                <asp:LinkButton runat="server" CssClass="btn-edit" style="display:inline-flex;align-items:center;" CommandName="ToggleRole" CommandArgument='<%# Eval("id") %>'>
                                    <%# Convert.ToString(Eval("role")) == "admin" ? "Kullanıcı Yap" : "Yönetici Yap" %>
                                </asp:LinkButton>
                                <asp:LinkButton runat="server" CssClass="btn-danger" style="display:inline-flex;align-items:center;" CommandName="DeleteUser" CommandArgument='<%# Eval("id") %>'>Sil</asp:LinkButton>
                            </div>
                        </div>
                    </ItemTemplate>
                </asp:Repeater>

                <div class="sub-form">
                    <h3 class="font-display" style="font-size:16px;color:#0C2340;margin-bottom:14px;">Yeni Kullanıcı Aç</h3>
                    <div class="form-grid-2">
                        <div class="field"><label>Ad Soyad</label><asp:TextBox ID="txtNewUserName" runat="server" CssClass="input" MaxLength="120" /></div>
                        <div class="field"><label>E-posta</label><asp:TextBox ID="txtNewUserEmail" runat="server" CssClass="input" TextMode="Email" MaxLength="160" autocomplete="off" /></div>
                    </div>
                    <div class="form-grid-2">
                        <div class="field"><label>Şifre</label><asp:TextBox ID="txtNewUserPassword" runat="server" CssClass="input" TextMode="Password" MaxLength="128" autocomplete="new-password" /></div>
                        <div class="field">
                            <label>Yetki</label>
                            <asp:DropDownList ID="ddlNewUserRole" runat="server" CssClass="select">
                                <asp:ListItem Text="Kullanıcı (Sadece Randevular ve Mesajlar)" Value="user" Selected="True" />
                                <asp:ListItem Text="Yönetici (Tam Yetki)" Value="admin" />
                            </asp:DropDownList>
                        </div>
                    </div>
                    <asp:Button ID="btnAddUser" runat="server" Text="Kullanıcı Oluştur" CssClass="btn-dark" OnClick="btnAddUser_Click" />
                </div>
            </asp:Panel>

            <!-- GÜVENLİK (ADMIN) -->
            <asp:Panel ID="pnlSecurity" runat="server" CssClass="panel-card" Visible="false">
                <h2 class="font-display" style="font-size:20px;color:#0C2340;margin-bottom:16px;">Şifre Değiştir</h2>
                <div class="form-grid-3">
                    <div class="field"><label>Mevcut Şifre</label><asp:TextBox ID="txtCurrentPass" runat="server" CssClass="input" TextMode="Password" MaxLength="128" /></div>
                    <div class="field"><label>Yeni Şifre</label><asp:TextBox ID="txtNewPass" runat="server" CssClass="input" TextMode="Password" MaxLength="128" /></div>
                    <div class="field"><label>Yeni Şifre (Tekrar)</label><asp:TextBox ID="txtNewPassConfirm" runat="server" CssClass="input" TextMode="Password" MaxLength="128" /></div>
                </div>
                <asp:Button ID="btnChangePassword" runat="server" Text="Şifreyi Güncelle" CssClass="btn-dark" OnClick="btnChangePassword_Click" />

                <h3 class="font-display" style="font-size:17px;color:#0C2340;margin:28px 0 12px;">Son İşlem Kayıtları</h3>
                <div class="table-wrap">
                    <table class="admin-table">
                        <thead>
                            <tr><th>Tarih</th><th>İşlem</th><th>Kullanıcı</th><th>Detay</th></tr>
                        </thead>
                        <tbody>
                            <asp:Repeater ID="rptAuditLogs" runat="server">
                                <ItemTemplate>
                                    <tr>
                                        <td dir="ltr" style="font-size:12px;color:#64748B;"><%# SecurityHelper.Encode(Eval("createdAt")) %></td>
                                        <td><strong><%# SecurityHelper.Encode(Eval("action")) %></strong></td>
                                        <td style="font-size:13px;"><%# SecurityHelper.Encode(Eval("actor")) %></td>
                                        <td style="font-size:13px;color:#475569;"><%# SecurityHelper.Encode(Eval("detail")) %></td>
                                    </tr>
                                </ItemTemplate>
                            </asp:Repeater>
                        </tbody>
                    </table>
                </div>
            </asp:Panel>
        </div>
    </section>
</asp:Content>
