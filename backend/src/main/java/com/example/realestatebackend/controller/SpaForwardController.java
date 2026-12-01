package com.example.realestatebackend.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class SpaForwardController {

    @RequestMapping(value = {
            "/",
            "/about",
            "/contact",
            "/buy",
            "/rent",
            "/properties",
            "/properties/{id:\\d+}",
            "/login",
            "/register",
            "/dashboard",
            "/dashboard/**",
            "/admin",
            "/admin/**"
    })
    public String forwardToSpa() {
        return "forward:/index.html";
    }
}
