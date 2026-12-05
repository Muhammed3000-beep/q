# PC KEY — Pardus LightDM Greeter UI scaffold
#
# Pardus Greeter loads Python modules from its module directory and calls
# module_init(). This module only adds the two requested entry-method buttons.
# QR is intentionally NOT allowed to unlock the session until a trusted
# verification daemon and PAM integration have been implemented.

def pc_key_show_qr(widget):
    dialog = Gtk.Dialog(
        title="PC KEY | QR ile giriş",
        transient_for=loginwindow.o("ui_window_main"),
        flags=Gtk.DialogFlags.MODAL
    )
    dialog.add_button("Kapat", Gtk.ResponseType.CLOSE)

    content = dialog.get_content_area()
    content.set_border_width(20)
    content.set_spacing(10)

    title = Gtk.Label()
    title.set_markup("<big><b>Telefonla güvenli giriş</b></big>")

    message = Gtk.Label(
        label=(
            "QR doğrulama sunucusu henüz yapılandırılmadı. "
            "Bu nedenle bilgisayar açılmayacak. "
            "Şimdilik ŞİFRE seçeneğini kullanabilirsin."
        )
    )
    message.set_line_wrap(True)
    message.set_max_width_chars(42)

    content.pack_start(title, False, False, 4)
    content.pack_start(message, False, False, 4)
    dialog.show_all()
    dialog.run()
    dialog.destroy()


def pc_key_show_password(widget):
    password_entry = loginwindow.o("ui_entry_password")
    login_button = loginwindow.o("ui_button_login")
    password_entry.show()
    login_button.show()
    password_entry.grab_focus()


def module_init():
    login_box = loginwindow.builder.get_object("ui_box_login")
    password_entry = loginwindow.o("ui_entry_password")
    login_button = loginwindow.o("ui_button_login")

    if login_box is None or password_entry is None or login_button is None:
        return

    # Hide only the password controls until the user chooses ŞİFRE.
    # LightDM/PAM authentication itself is not changed.
    password_entry.hide()
    login_button.hide()

    method_box = Gtk.Box(
        orientation=Gtk.Orientation.HORIZONTAL,
        spacing=10
    )
    method_box.set_halign(Gtk.Align.CENTER)

    qr_button = Gtk.Button(label="QR KOD")
    password_button = Gtk.Button(label="ŞİFRE")

    qr_button.set_tooltip_text("Telefonla giriş (sunucu kurulmamış)")
    password_button.set_tooltip_text("Mevcut Pardus parolası")

    qr_button.connect("clicked", pc_key_show_qr)
    password_button.connect("clicked", pc_key_show_password)

    method_box.pack_start(qr_button, True, True, 0)
    method_box.pack_start(password_button, True, True, 0)

    login_box.pack_start(method_box, False, False, 8)
    method_box.show_all()
